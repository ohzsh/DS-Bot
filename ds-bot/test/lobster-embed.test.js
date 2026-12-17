import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isProtectedApp } from '../src/host/computer/index.js'
import {
  applyLobsterCssVars,
  getLobsterBridge,
  isLobsterEmbedded,
  isLobsterSettingsPaneMode,
  mapHostLanguageToDsBot,
  mapHostThemeToDsBot,
  normalizeAccountSnapshot,
  normalizeLobsterUiConfig,
  parseOpenSettingsPayload,
  readSyncLobsterUiConfig,
  resolveAbsoluteFilePath,
  setLobsterSettingsPaneMode,
} from '../src/client/lobster-embed.js'
import { SidebarIcon } from '../src/client/icons.js'

describe('LobsterAI Computer Use self-protection', () => {
  it('blocks LobsterAI bundle IDs, display names, and executable paths', () => {
    assert.equal(isProtectedApp({ id: 'com.lobsterai.app' }), true)
    assert.equal(isProtectedApp({ id: 'COM.HGJ.BOT' }), true)
    assert.equal(isProtectedApp({ name: 'HBot' }), true)
    assert.equal(isProtectedApp({ path: '/Applications/HBot.app' }), true)
    assert.equal(isProtectedApp({ executablePath: 'C:\\Program Files\\HBot\\HBot.exe' }), true)
    assert.equal(isProtectedApp({ name: 'LobsterAI' }), true)
    assert.equal(isProtectedApp({ name: '海管家 Bot' }), true)
    assert.equal(isProtectedApp({ path: '/Applications/LobsterAI.app' }), true)
    assert.equal(isProtectedApp({ executablePath: 'C:\\Program Files\\LobsterAI\\LobsterAI.exe' }), true)
    assert.equal(isProtectedApp({ executablePath: '/usr/local/bin/hgj-bot' }), true)
  })

  it('still permits ordinary third-party desktop applications', () => {
    assert.equal(isProtectedApp({ id: 'com.apple.Safari', name: 'Safari', path: '/Applications/Safari.app' }), false)
    assert.equal(isProtectedApp({ id: 'com.microsoft.VSCode', name: 'Visual Studio Code', path: '/Applications/Visual Studio Code.app' }), false)
  })
})

describe('LobsterAI embedded UI bridge helpers', () => {
  it('returns inactive defaults when not embedded', () => {
    assert.equal(getLobsterBridge({}), null)
    assert.equal(isLobsterEmbedded({}), false)
    const cfg = readSyncLobsterUiConfig({})
    assert.equal(cfg.embedded, false)
    assert.equal(cfg.hideClassicMode, false)
    assert.deepEqual(cfg.hiddenSettingsPages, [])
  })

  it('activates embedded defaults and merges custom CSS vars safely', () => {
    const scope = {
      dsBotApp: {
        lobster: {
          embedded: true,
          uiConfig: {
            brandName: 'Bot 团队',
            customCssVars: {
              '--bt-accent': '#2563eb',
              'ignored-prop': 'red',
            },
          },
        },
      },
    }
    assert.equal(isLobsterEmbedded(scope), true)
    const cfg = readSyncLobsterUiConfig(scope)
    assert.equal(cfg.embedded, true)
    assert.equal(cfg.hideWindowFrameChrome, true)
    assert.equal(cfg.hideClassicMode, true)
    assert.equal(cfg.hideStandaloneUpdater, true)
    assert.equal(cfg.brandName, 'Bot 团队')
    assert.deepEqual(cfg.customCssVars, { '--bt-accent': '#2563eb' })
    assert.deepEqual(cfg.hiddenSettingsPages, ['account', 'deepseek-services', 'im'])
  })

  it('parses settings pane payloads and manages pane-only document state', () => {
    assert.deepEqual(parseOpenSettingsPayload('bots'), { close: false, page: 'bots', paneOnly: false })
    assert.deepEqual(parseOpenSettingsPayload({ page: 'schedules', paneOnly: true }), { close: false, page: 'schedules', paneOnly: true })
    assert.deepEqual(parseOpenSettingsPayload({ page: null, paneOnly: false }), { close: true, page: null, paneOnly: false })

    const fakeDoc = { documentElement: { dataset: {} } }
    assert.equal(isLobsterSettingsPaneMode(fakeDoc), false)
    assert.equal(setLobsterSettingsPaneMode(true, fakeDoc), true)
    assert.equal(isLobsterSettingsPaneMode(fakeDoc), true)
    assert.equal(setLobsterSettingsPaneMode(false, fakeDoc), false)
    assert.equal(isLobsterSettingsPaneMode(fakeDoc), false)
  })

  it('normalizes enterprise account snapshots safely', () => {
    assert.equal(normalizeAccountSnapshot(null), null)
    const snap = normalizeAccountSnapshot({
      isLoggedIn: true,
      displayName: ' zsh ',
      enterpriseName: '龙猫测试企业-01',
      roleLabel: '管理员',
      creditsLabel: '0 / 1000 积分',
      canSwitchEnterprise: true,
      canOpenAdminConsole: true,
      canPurchasePlan: true,
      enterprises: [
        { id: 'ent-1', name: '龙猫测试企业-01', active: true },
        { id: 'ent-2', name: '测试企业-02', active: false },
        { bad: true },
      ],
    })
    assert.equal(snap.isLoggedIn, true)
    assert.equal(snap.displayName, 'zsh')
    assert.equal(snap.canSwitchEnterprise, true)
    assert.equal(snap.enterprises.length, 2)
  })

  it('normalizes theme and language mappings cleanly', () => {
    assert.equal(mapHostThemeToDsBot('dark'), 'dark')
    assert.equal(mapHostThemeToDsBot('light'), 'light')
    assert.equal(mapHostThemeToDsBot('system'), undefined)
    assert.equal(mapHostLanguageToDsBot('zh'), 'zh')
    assert.equal(mapHostLanguageToDsBot('zh-CN'), 'zh')
    assert.equal(mapHostLanguageToDsBot('zh-TW'), 'zh-TW')
    assert.equal(mapHostLanguageToDsBot('en-US'), 'en')
    assert.equal(mapHostLanguageToDsBot(''), null)
  })

  it('applies and cleans up CSS custom properties on document root', () => {
    const props = new Map()
    const fakeRoot = {
      style: {
        setProperty: (k, v) => props.set(k, v),
        removeProperty: (k) => props.delete(k),
      },
    }
    const dispose = applyLobsterCssVars(fakeRoot, { '--bt-accent': '#123456', bad: 'nope' })
    assert.equal(props.get('--bt-accent'), '#123456')
    assert.equal(props.has('bad'), false)
    dispose()
    assert.equal(props.size, 0)
  })

  it('resolves relative and absolute preview paths cleanly', () => {
    assert.equal(resolveAbsoluteFilePath('/Users/test/ws', 'reports/q1.docx'), '/Users/test/ws/reports/q1.docx')
    assert.equal(resolveAbsoluteFilePath('/Users/test/ws/', '/tmp/abs.md'), '/tmp/abs.md')
    assert.equal(resolveAbsoluteFilePath('C:\\work\\proj', 'docs/a.xlsx'), 'C:\\work\\proj\\docs/a.xlsx')
    assert.equal(resolveAbsoluteFilePath('', 'plain.txt'), 'plain.txt')
    assert.equal(normalizeLobsterUiConfig({ hideSponsors: false }, true).hideSponsors, false)
  })

  it('renders paired expanded and collapsed sidebar toggle icons', () => {
    const expanded = SidebarIcon({ collapsed: false })
    const collapsed = SidebarIcon({ collapsed: true })
    assert.equal(expanded.type, 'svg')
    assert.equal(collapsed.type, 'svg')
    const expandedChildren = expanded.props.children
    const collapsedChildren = collapsed.props.children
    assert.notEqual(JSON.stringify(expandedChildren), JSON.stringify(collapsedChildren))
    const expandedPath = expandedChildren.find(el => el?.type === 'path')?.props?.d ?? ''
    const collapsedPath = collapsedChildren.find(el => el?.type === 'path')?.props?.d ?? ''
    assert.ok(expandedPath.length > 0 && collapsedPath.length > 0 && expandedPath !== collapsedPath)
  })
})
