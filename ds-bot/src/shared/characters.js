import { INKS, GRADIENTS, inkName, isHex, inkFill } from './inks.js'
import { lruGet, lruSet } from './lru.js'

// -------------------------------------------------------------------------
// Characters: DS Bot's own avatars, small 3D models (avatar/models.js) seen from a
// three-quarter view and flattened into crisp silhouettes in a 100-unit box, with
// optional accent decals. The eyes [cx, cy, width, height, tilt] are cut out of every
// layer, so they show whatever sits behind the avatar. dev/characters.mjs builds this
// table; the avatar engine turns the same models when a mark moves.
export const CHARACTERS = {
  whale: {label:'Whale',body:'M48.6 18.8l16.6 3.6 1.2 1.3 1 4.3 7.9 1.8 1.2 1 .6 1.6 8-.6 4.8 .7 2.7 1.5 1.8 2.5 1.4 5.8 .1 6.2-1.3 6.2-2.5 6.2-3.8 5.7-4.7 4.9-5.6 4.1-6.2 3.1-6.2 1.8-6.6 .7-6.2-.5-5.8-1.7-5-2.7-4.2-3.5-4.3-5.3-4.6-7.5-4-3.7-2.2-.6-7.5 1-4.5-.3-4.3-1.7-1.4-1.3-.8-1.4-.2-1.3 .4-1.3 2-2.3 3.9-1.6 5.8-.8 1.1-.7 .6-.8 .1-1.4-2.3-6.2-.9-4.8 .3-4 1.3-2.2 1.1-.5 1.7 .3 1.8 1.1 2.2 2.3 2 3 1.8 3.9 2.6 10.2 1.6 1.7 2.7 .7 .4-2.8-1.5-8.9 .4-1.3 1.1-1 4.4-1.8 1.3-1.2 .5-1.7-.7-4.9 .7-1.7z',shade:'M66 23.2l.6 .9 .4 4 .4 .5 .1 1.3 .9 1.8-.6 .3-.9-.3-.8 .7-.7 1.5 .2 1.5 1.3 .5 1.8-2.2 2.7-.1 4.4-1.7 .4-.8 .5 0 .5 3.6 .5 .5 0 2.2 .5 .4 .2 1.7-1.3-.3-4.4 1.7-2.2 1.4-3.1-1.6-1.6 2.5-2 2-.8 .3-1.4-.5-.9 .2-5.7 3.6-1.4-1.7-1.3-7.5 .9-.8 7.1-2.7 .4-2.2-1.8-2.7-.6-3.5 1-.9 5.9-2.2 .6-.5zM21.7 26.3l2.3 2.7 2.2 4 1.8 5.3 1 5.7 1.5 2.7-.3 1.3 .3 1.8 3.6 6.6 .5 4-.6 1.3-.7 .7-1.3 .1-1.3-.7-3.1-3.4-3.6-2.7-3.5 0-4 .9-4.9-.1-3.5-.9-3.2-2.3 12-4.1 3.1 .4 1.8-.1 1.7-1 1.6-1.8 0-.9-.8-1.8-3.5-2.6-.4-.9 .6-10.2zM93.4 35.2l1 1.3 .8 2.7 .7 6.2-.6 6.9-1.8 5.5-3.6 6.5-3.9 4.9-4 3.6-4.4 3.1-4.5 2.2-6.8 2.2-6.9 .9-5.7-.4-5.3-1.3-4.9-2.2-4.8-3.6-3.2-3.6 0-.3 2.7-.7 6.2-2.6 4.4-1.2 15.7-12.4 13.5-6 9.7-5.4 4-3.3 1.3-1.7zM56.9 54.7l1.6 .4-.2 .9-1.5 1.4-1.4-.1-.3-.4 .2-.9z',light:'M41.2 21.5l1-.3 2.2 .7 5.7 1 .5 .4 5.7 .9 1 .8-1 1.2-.9 .3-15.2-3.3-.3-.4zM16.4 24.6l.5 0-1.7 2 .3-1.1zM40.3 29.9l15.6 3.3 .9 .4 .1 .7-1.5 .9-2.6-.1-12.4-2.7-1.9-.7 1.3-.9zM35.1 33l8.8 1.8 .6 .4 1.6 .1 .5 .4 3.5 .4 1.2 .9-.5 .8-1.1 .7-16.4-3.5-.4-.3 .3-.4zM17.8 43.2l.6 0 .3 .8-.9 .5-1.2 0zM36 45.8l4.8-.1 2.2 .5 6.2 2.6 1 1 0 .9-1 .6-1.7-.2-3.4-2.6-2.8-1.2-7.2-.2 .7-.8zM8.1 46.3l.6 0-4.2 3.7-.1-.6 .6-.9z',eyes:[[71.6,57.7,8.4,20.3,-7.8],[83.1,53.3,7.2,20.4,-7]]},
  octopus: {label:'Octopus',body:'M41.9 4.2l4.4-.2 4.5 .3 8 2 4 1.7 3.5 2.1 3.4 2.7 2.8 3 2.4 3.3 1.9 3.4 1.5 4 .8 4 .3 4-.3 4.5-.9 4-1.4 4 1.4 1.5 9.8 5.7 1.7 1.5 1.2 1.6 .9 2.3 .4 2.3-.2 2.3-.8 2.3-1.6 2.2-2.2 1.8-2.9 1.1-2.3 .1-2.2-.3-6.6-3.2 2.7 6.2 .2 4-.6 2.3-1.4 2.3-1.8 1.7-1.7 1-4 .8-4-.9-2.8-2-2.3-3.6-.3 .7 .2 5.7-1.6 3.8-1.7 1.8-2 1.3-2.6 .8-2.3 .1-3.4-.9-3-2.3-1.7-2.8-1.3-5.2-.3-.6-.6 .1-3.1 7.9-2 2.9-1.7 1.3-2.3 1-2.3 .4-2.3-.2-2.4-.8-2.4-1.7-1.7-2.3-.9-2.3-.3-2.3 .3-2.2 4.8-13.8 .4-3.4-1.2-3.4-6.9-7.9-3.4-6.4-1.2-4-.6-4 0-4 .5-4.5 1.6-5.2 2.5-5.1 3.2-4.6 4.3-4.3 5-3.7 5.3-2.7 5.7-1.9z',eyes:[[53.6,44.1,8.6,19.9,-10],[71.1,37.5,6.1,19.9,-10]]},
  starfish: {label:'Starfish',body:'M39.8 4.5l3.3-.4 6.1 1.3 1.8 .8 13.1 14.7 14.6-1 1.8 .2 5.6 1.2 1.9 .8 1.9 2 .6 2.4-.3 1.8-9.6 23.4 5.6 23.9-.1 1.9-.7 1.4-2.1 1.7-2.8 .6-19.2-1.9-16.3 15.4-1.9 1-1.9 .3-7.9-1.7-1.6-.9-1.2-1.4-.9-2.4-2.8-23.8-15.5-13.2-1.4-1.8-.4-1.9 .3-1.9 1.4-1.8 18.4-13.1 7.3-24.8 1-1.6z',eyes:[[54.4,53.5,7.2,18.8,-10],[65.5,49.3,7.2,18.8,-10]]},
  jellyfish: {label:'Jellyfish',body:'M54.9 4l5.2 .2 5.2 .7 4.7 1.4 4.6 1.9 3.9 2.4 3.3 2.9 3 3.5 2.1 3.6 1.2 3.4 .8 3.7 .2 4.2-.5 3.1-1 2.7-1.8 2.5-5.8 5.4 6.9 24.2-.1 2.6-1.5 2.7-2.6 1.5-3.2 0-2.5-1.6-1.3-2.1-6.2-21.8-.5-.4-2.1 .8-.3 .9 5.6 29.4-.8 2.7-2.1 2.1-2.9 .8-2.7-.7-2-1.7-1-2.1-5.4-27.6-1.7 .3-.4 .5 5.8 32.1-.9 2.6-1.7 1.8-2.1 .9-2.7-.1-2.6-1.6-1.3-2.1-6-31.5-2.2 0-.5 .5-.2 2.1 2.9 30-.7 2.1-1.5 1.8-2.1 1.1-2.6 .1-1.6-.5-1.5-1.2-1.5-2.9-3.3-30.2-.8-1.3-1.3-1.1-4.9-1.6-3-1.5-1.8-1.6-1.6-2.1-1.5-3.7-.9-4.2-.2-4.2 .7-4.8 1.9-5.7 3.3-5.8 4.5-5.3 5.6-4.8 6.3-3.8 6.9-2.9 7.3-1.9z',eyes:[[57.5,41,8.3,19.9,-12],[73.5,35.4,6.9,19.8,-13.7]]},
  crab: {label:'Crab',body:'M68 4.2l2-.2 2.2 .6 1.9 1.3 1.1 1.4 5 18.7 0 2.2-.7 1.8-4 5-1.7 3.2-.3 1.4 .3 1.3 3.3 4.1 2 4.5 7.7 .5 2.2 1.4 1.1 1.8 .2 1.4-.2 1.8-.7 1.3-1.2 1.2-2.3 .9-5.9 0-1 .2-.2 .5 1.8 1.3 4.9 2.4 1.4 1.3 1.1 2.7-.5 2.7-2 2.1-1.4 .5-1.8 .1-10-4.4-3.4 3.1-3.9 2.7-4.1 2.3-4.5 1.8-4.5 1.3-4.6 .8-10.4 .2-1.6 1.3-7.7 11.8-2.5 1.4-1.8 0-1.4-.4-1.4-.9-.9-1.3-.5-2.9 .5-1.8 4-6.3-.3-.1-3.7 2.8-2.7 .5-1.7-.5-1.2-.9-1.5-2.7 .2-2.3 1-1.8 7.5-6.8-1.1-3.2-.4-3.7 .3-3.6 1.1-3.6-1.5-1.2-5.3-2-1.5-1.4-1-1.8-2.1-19 .6-3.2 1.2-1.8 1.8-1.4 5.4-1.8 4.6-2.8 2.7-.5 1.8 .6 1.6 1.3 1 1.8 .1 2.3-1.3 2.8-5.3 4-.7 2.3 .1 1.8 .4 .6 5-4.4 2.7-.9 1.8 .3 1.4 .7 1.4 1.4 .6 1.4-.1 3.2-.7 1.3-1.4 1.4 .2 .2 6.8-3.2 6.8-2 6.4-.8 7.7 .2 1.6-1.2 .3-1.8-6.9-.7-1.8-.6-2.1-2.4-.4-2.7 1.1-2.7 2.3-1.6 1.8-.3 6.8 .2 .4-1-.8-3.6-.5-.7-5 .4-2.2-.7-2-2.2-.5-3.2 1.1-2.3 1.8-1.5 5.9-1.1z',eyes:[[53.6,62.8,8.2,19.8,-11.7],[67.9,57.7,6.7,19.7,-13.1]]},
  dolphin: {label:'Dolphin',body:'M32.3 10.1l2.5 .3 14.2 7.7 8.5 3.6 9.5 2.2 6.2 2.2 9.9 6.1 10.6 4 1.7 1.9 .6 2.8-.6 1.9-1.4 1.6-10.4 3.7-10.2 8.9-5.9 6.8-5.9 10.7-1.7 1.4-2.4 0-1.6-1.4-.5-1.4-.4-7.1-.8-1.8-1.4-1.2-2.4-.9-5.7-.6-3.3 .6-2.8 1.3-6.4 4.5-1.7 1.9-2 4.3-1.5 8-1.3 3.8-2.3 3.3-1.4 .8-1 0-1.8-1.2-1.4-2.9-.7-3.8-.3-6.1-1.3-4.3-.9-.9-4.5-1.9-3.3-2.3-2.1-2.5-.7-2.8 .4-1.2 1-1.1 2.8-1.1 4.8 .1 6.1 1.9 1-.3 .5-.7 2.8-8.5 1.4-7.6 1.1-3.3 2.3-4.3 4.9-6.2 1-2.3-.2-2.9-4.1-9.9 .5-2.4z',eyes:[[60.5,46.2,7.7,18.5,-9.5],[72.7,43.3,6.2,18.6,-10.8]]},
  turtle: {label:'Turtle',body:'M41.1 4.5l3.3-.5 2.8 .3 2.9 1 2.9 1.8 2.3 2.6 1.5 2.9 .6 2.8 .4 4.8 6.1 3.6 4.8 4.5 9.1-.6 3.8 .5 3.3 1 3.1 1.5 2.3 1.9 1.5 2.4 .3 2.4-.5 1.9-.9 1.4-2.9 2.5-4.3 1.9-6.7 1.3 .2 8.6-.6 4.3-1.1 4.3 .2 .5 4.3 2.9 2.5 3.3 .6 1.9 .2 1.9-.5 1.9-1 1.5-2.9 1.7-3.3 .4-3.8-.8-4.3-2.1-4 3.1-4.6 2.3-4.3 1.2-5.7 .6-1.6 1.2-2.7 4.8-2.9 3.3-3.3 2.2-3.4 .6-1.9-.7-1.3-1.1-.9-2-.3-2.3 .7-4.3 2.8-5.8 .3-1.9-.7-1.4-4.7-5.7-2.8-5.3-.2-.2-3.9 2.4-3.3 1.5-2.9 .8-2.8 .2-2.4-.6-1.4-1.1-.9-1.5-.4-2.4 1.3-4.8 3.3-5.2 4.8-4.9 6-4.2 1.1-5.3 2-5.2 2.1-3.8 3.7-4.8 .6-1.4 .1-1.5-1.4-6.2 .3-2.8 .7-2.5 1.5-2.5 1.9-2.2 2.4-1.7z',eyes:[[54.4,53.8,8.5,19.8,-11.3],[68.3,49,6.4,19.7,-13.1]]},
  puffer: {label:'Puffer',body:'M55.2 4.2l2.4 0 1.7 1.4 2.7 12.4 1.1 1.9 2.2 1.9 2.4 1.5 .4-.1 10.1-4 1.9 .2 1.6 1.5 .4 1.4-.1 1.5-4.1 8.5-.3 1.5 2.9 6.7 1.5 7.7 4.7 3.2 .8 1.5 .1 1.4-.5 1.4-1.3 1.3-4.9 1.6-1.6 4.3-2 3.8-2.5 3.5-3 3.2 1.4 9.1-.2 1.4-1 1.4-2 1-1.9-.3-7.6-5.8-4.8 1.4-2.4 1.3-1.4 1.5-5.6 10.5-1.5 .9-1.5 .2-1.7-.7-1.2-1.4-2.4-11.9-1.1-1.9-2.2-1.9-2.4-1.5-.4 .1-10.1 4-1.9-.2-1.6-1.5-.4-1.4 .1-1.5 4.1-8.5 .3-1.5-2.9-6.7-1.5-7.7-4.7-3.2-.8-1.5-.1-1.4 .5-1.4 1.3-1.3 4.9-1.6 1.6-4.3 2-3.8 2.5-3.5 3-3.2-1.4-9.1 .2-1.4 1-1.4 2-1 1.9 .3 7.6 5.8 5.3-1.6 1.9-1.1 1.4-1.5 5.3-10z',eyes:[[58.8,55.5,8.9,20.6,-10.7],[73.5,50.4,6.6,20.5,-12.2]]},
  seal: {label:'Seal',body:'M48.7 9.3l6.2-.1 6.3 1.5 5.3 2.8 4.6 4 3.1 4.3 2.1 4.4 1.1 4.4 .8 7.7 4.4 6.3 2.5 6.3 1.7 1.7 4.9 2 2.4 1.7 1.6 2.4 .2 2.4-1.3 2.2-2.9 2-3.4 1.1-4.9 .8-2.4 1-3.9 4.4-3.3 3-3.9 2.7-4.4 2.3-5.3 1.9-5.3 1-5.4 .3-5.3-.4-6.8 4.6-3.4 1.8-3.8 1.1-2.9-.2-2.1-1.5-.6-2.9 .9-3.4 2.5-4.9-6.5-5.8-4.9-3.1-5.8-2.6-2.2-2-1.6-2.9-2.5-7.3-.5-3.4 .3-2.9 .7-1.9 1.5-1.5 1.9-.6 1.9 .3 2 1 1.9 1.7 5.8 8.1 2.4 1.1 2-.6 2-4.2 1.1-3.9 .1-3.4-1.1-7.2 0-4.4 .9-4.8 2-4.9 3.2-4.8 4.8-4.3 5.4-2.9z',eyes:[[55.4,43.7,8.4,17.9,-9.6],[67.6,40.4,7.1,18.1,-6.6]]},
  penguin: {label:'Penguin',body:'M41.2 4.3l6.2-.2 6.1 1.5 3.1 1.6 3.1 2.2 5.7 6.3 1.5 1.1 2.1 .7 8.2 1.1 1.6 .7 .8 1 .5 1.5-.8 2.4-1 .8-6.2 2.4-.9 .6 .1 .5 17.3 10.8 1.6 2.1 .8 3.1-.3 2.1-1 2-1.6 1.7-2.1 1-3.6 .2-4.6-2.4-.7 .1 .3 5.6-.5 5.7-1.4 5.7-2.2 5.1 .3 .5 4.7 1.3 2.3 2.3 .5 1.6-.1 1.5-1.7 3.2-4.1 3.2-5.2 1.7-5.1 .3-5.7-1.2-2.8 4.7-2.9 2.6-4.6 2.1-5.1 .9-5.2-.8-2.1-1.1-1.1-1.2-.7-1.5 0-2.1 2.5-4.6-.1-1.5-7.1-6.7-2.7-3.6-2.1-3.5-.5 0-3.6 6.2-2.1 1.4-2.6 .7-2.5-.4-2.6-1.5-1.7-2.4-.6-2.6 .7-3.1 11.4-22.2 1.7-9.2-.4-8.8 .1-3.6 .8-3.6 1.4-3.6 3-4.6 3.7-3.5 4.6-2.7z',eyes:[[48.2,32.5,8.6,19,-10],[61.8,28.2,6.3,19,-10]]},
  shark: {label:'Shark',body:'M39.3 11.1l2.5 .4 18.7 14 4.1 2.2 9.2 1.1 10.9 3.4 5.5 .7 1.9 .7 1.8 1.3 1.5 2.2 .6 2.3-.3 2.7-1.4 2.5-4.1 4.1-4.1 7.1-3.1 4.1-3.3 3.4-5.5 4.4-6.4 5.8-8.2 11.3-2.3 .4-1.2-.6-.9-.9-.5-1.4 0-5-.6-1.4-1.2-.9-13.4-1.5-10-3-2 1.3-1.8 2.3-6 13.7-1.7 1.1-1.8 0-1.5-1.1-.7-1.8 1.7-14.2-2.1-10.5-.7-1.8-8.5-13.3-.3-2.3 .7-1.3 .9-.7 1.4-.4 1.3 .3 13.8 11.8 1.3 .4 .9-.5 5-7.3 4.5-5 4.3-4.1 1.7-2.7 .1-2.8-3.7-16.9 .7-2.3 1.1-.9z',eyes:[[66.6,53.3,7.8,19.9,-13.3],[78.2,48.7,6.4,19.9,-14.9]]},
  manta: {label:'Manta',body:'M57.9 4l2.1 .3 1.5 .7 2.1 2.5 .4 2.5-.8 9.1 .8 2.5 1.5 2 3.3 1.5 23.8 8.2 2.3 2.3 .7 3.1-.7 2.5-1.8 1.9-15.5 8.8-1.5 1.3-5.1 9.8-2 3.2-2.6 3.1-5.5 5-1.9 2.5-.9 2.5-3.4 14.6-1.2 1.6-2 .5-1.6-.6-1.1-1.5-2.9-15.6-.7-2-1.3-1.5-3.5-1.7-5-3.2-2.5-.8-21.6 4.8-2 .1-2-.7-1.7-1.5-1-2-.2-2 1.1-3 22.4-31.7 2.9-3.5-.3-2-3.1-7.5 .1-2.5 1.1-2 1.3-1.2 2-.8 2-.1 2 .7 2 1.9 3.5 6.8 6-2.1 2.6-1.5 1.4-2.2 1.2-8.6 .9-1.9 2-1.9z',eyes:[[53.6,52.6,8.3,19,-8.4],[68,47.5,6.7,19.1,-6.6]]},
  squid: {label:'Squid',body:'M44.3 4.2l3.5-.1 3.5 1.2 8 5.6 22 11 1.5 1.6 .6 2.2-.2 1.5-.7 1.5-2.2 1.7-2 .4-7.5-.9-.8 .3 2.9 5.5 1.7 6 .9 8.5-.5 4.1-.9 3.5 6.2 19.5-.4 2.5-1.1 1.1-1.5 .5-1.5-.1-1-.5-1-1-5-8.9-.4 .9 2 12.5-.3 2-.8 1.1-1.5 .9-1.5 .2-1.8-.7-1.2-1.5-2.5-6.7 .4 10.7-1.4 2.1-2.5 .7-2-.8-1.2-1.5-4.3-15.2-.4 1.2-1.6 16.5-1.3 2-2.2 .7-2.3-.7-1.4-2-2.5-24.5-1.8-5.5-4-8.9-2-7.7-.5-.4-5.5 4.9-2.5 1-2-.3-1.8-1.2-1-1.5-.4-2 .7-2.5 16-26 4.1-9 3-3.5 1.9-1.2z',eyes:[[57.1,53.1,8.5,18.9,-9.8],[69.8,48.9,6.1,19,-9.3]]},
  seahorse: {label:'Seahorse',body:'M34.3 4.4l2-.4 2.5 .1 13.4 2.6 3.1 1.4 3 2 6.2 6.4 1.5 .4 12.3 .9 2.1 1.2 1.1 1.9 .1 3-1.7 2.6-11.8 4.4-1.6 1.2-.6 2.1 .3 2 2.7 6.2 1.1 4.6 0 4.6-.9 4.6-1.5 3.6-2 3.1-2.7 3-8 7.2-1.7 2.6-1.9 4.1 .4 1.2 2 0 2-.7 1.6-1.3 1.9-2.8 2.8-7.2 1.2-1.5 1.3-.9 1.5-.6 2.1-.1 2 .7 1.6 1.3 1.2 2.2 .1 2.5-2.9 8.2-1.4 7.2-1.7 3.1-3 2.1-3.1 .4-5.6-.5-6.7 .7-5.7 1.8-2.5 .4-2.6-.4-2-1.1-2.1-2.3-.9-2.7 .1-3 1-6.2 .1-7.7-.4-3-1-2.6-2-3.4-5.6-.5-3.1-1.5-2-2.3-1.2-2.6-.5-4.6 1.3-4.6 2.3-3.1 4.2-2.9 .8-1.2-.3-1.5-2.1-4.6-1-4.1-.1-4.6 .8-4.6 5.1-12.4 2.2-2.5z',eyes:[[50.4,32.1,7.6,17.2,-10],[61.6,28.2,5.4,17.2,-10]]},
  narwhal: {label:'Narwhal',body:'M55.6 25.6l6.4 .4 5.7 1.6 4.3 2.4 4.8 4.1 1.8 .8 2.1 .2 13.1-1.2 1.6 .8 .6 1.3-.2 1.3-1.1 1.3-11.3 4.4-1.4 .9-.7 1.3 0 3.9-.7 3.9-1.2 3.5-1.9 3.5-2.4 3.3-3.1 3-3.5 2.7-3.9 2.2-5.7 2.1-6.1 1.1-6.1-.2-5.6-1.2-4.8-2.2-4.4-3.4-3.3-3.9-3.2-6.1-3.5-3.2-1.8-.4-6.1 .6-3.9-.3-3.8-1.5-2-2.2-.1-2.2 1.8-2.1 2.8-1.2 4.8-.7 1.1-.8 .2-1.3-1.7-5.2-.5-3.5 .5-3 1.3-1.4 1.3-.2 1.3 .4 1.7 1.3 1.8 2 2.5 4.4 2.1 6.5 1.5 2 2.6-4.9 2.2-3.2 3-3.1 3.5-2.8 3.9-2.3 4.4-1.8 4.8-1.3z',eyes:[[61.7,54.3,8.3,20.1,-10.8],[72.6,50.2,6.6,20,-11.4]]},
  scallop: {label:'Scallop',body:'M43.7 4.3l2.7-.3 3.2 .6 2.6 1.4 2.2 2.1 2.6-2.3 3.2-1.5 3.7-.2 3.2 .8 3 2.1 1.9 2.7 1 3.1 0 3.2 .5 .5 2.6-.8 2.7 0 4.2 1.4 2 1.6 1.6 2.1 .9 2.1 .4 2.7-.8 4.2-4.1 7.5 .8 5.3 0 3.7-.7 4.2-1.3 3.8-1.8 3.7-2.3 3.4-7.3 7.7 8.4 1.8 1.6 .9 1.2 2.1 .8 4.8-.4 2.7-2.1 1.8-33.5 12.6-1.6 .2-6.9-1.4-1.9-1-1.2-2.2-.9-5.3 .5-2.1 1.4-1.5 7-2.7 1.4-1.1 .1-1.1-1.4-2.6-7.1-2.8-5.1-3.6-2.9-3.3-4-6.3-6.9-3.7-2.4-2-1.8-3.3-.6-3.2 .3-2.6 .7-2.2 1.4-2.1 1.6-1.5 2.1-1.2 2.2-.7 5.3 .1 .1-.4-3.6-5.8-.9-3.2 .2-3.7 1.9-3.8 2.3-2.2 3.2-1.4 3.2-.4 3.8 .9 .1-4.3 1.4-3.4 2.6-2.9z',eyes:[[57.4,54.5,8.5,19.9,-10],[72.6,49,6.8,19.9,-10]]},
  fish: {label:'Fish',body:'M36.8 10.4l3.3-.1 20.4 5.2 2.7 1.2 5.9 3.6 8.6 2.2 7 3.5 5.6 4.8 2.1 2.7 1.8 3.2 1.1 3.2 .6 3.3 0 3.2-.5 3.2-2.5 5.9-4.5 5.4-5.3 3.9-7.6 3.5-4.8 6-2.1 1.4-2.7 1-3.8 .3-3.8-1-2.7-2.2-2.6-4.8-1.7-1.6-10.2-4-1.6 .2-2.7 2.9-12.3 21-2.7 2-1.6 .4-2.2-.1-2.1-.9-1.9-1.6-1-2.2-.2-2.7 8.8-21.5 .5-3.2-.4-3.8-1-1.8-15-13.8-1.5-2.7 0-3.2 .9-2.2 2.2-2 2.7-.9 2.6 .3 1.7 .7 18.2 12.5 2.4-5.7 4.2-5.9 .7-1.6-.7-2.2-5.2-6.4-.9-2.2 0-2.1 .6-1.7 1.3-1.6z',eyes:[[71.4,49.5,8.3,19.8,-9.6],[85.2,46.2,6.6,20,-10.6]]},
  conch: {label:'Conch',body:'M22.6 18.7l4.5 .1 4.7 1.7 5.2-1.4 5.2 0 5.3 1.5 5.2 2.8 4.2-1.7 4.7-1.1 4.7-.5 4.2 .2 7.3 1.9 3.7 1.7 3.1 2.1 4.2 3.8 3.3 4.6 2.4 5.2 1.3 5.7 .1 5.8-.9 5.8-2.2 5.7-3.1 5.2-4.2 4.8-5.1 3.8-5.7 2.9-6.3 1.7-6.3 .5-5.7-.8-5.8-1.9-5.2-3.1-3.2-2.6-2.7-3.2-2.5-4.1-2.5-5.8-4.3-4.4-3.1-4.3-3.7-2-3.1-2.4-6.3-7.2-8.8-8-1-1.5-.1-2.1 1.5-2.1 1.6-.6 6.8-.8 2.4-2.8 1.8-1.5 2.1-1z',eyes:[[70,56.7,8.8,20.5,-10.5],[84.7,51.7,7.1,20.5,-11.1]]},
  lobster: {label:'Lobster',body:'M70.4 4.4l3.4-.3 1.8 .6 1.6 1 2.5 3.2 1.4 4.4 .1 4.9-1.2 4.9-2.1 4.1-4.6 5.4-1.5 3-.4 1.8 .4 1.4 2.2 3.5 1.9 4.1 1.1 4 .7 4.4 0 4.5-.7 4.5-1.2 4-1.9 4 3.9 1.4 2.5 1.7 1.4 2.2 .1 2.7-1.4 2.3-3 1.8-3.2 .6-4.9-.2-2.7 5.3-1.7 1.7-1.8 1.1-2.3 .6-2.6-.1-2.3-.9-2.2-1.8-3.3 3-2.8 1.8-2.8 .9-2.7-.1-1.4-.8-.9-1.3-.3-1.8 .2-1.8 1.7-4 4.5-4.9 .2-1.4-4.1-3.5-2.6-3-2.4-3.7-1.8-4.1-1.2-4.4-.6-4.5 .2-4.9 .8-4.5-3-2.4-4.5-1.4-2-1.1-2-1.5-1.8-2-1.8-3.2-1-3.5-.3-3.6 .6-3.1 1-2.3 1.3-1.7 1.7-1.4 2.1-.8 2.2-.2 2.3 .5 2.2 1.1 2.2 1.8 3.1-1.8 1.8-.1 1.4 .4 1.8 1.8 .5 2.2-2.5 9-.3 3.3 2.4-2.4 2.5-2 2.7-1.5 3.1-1.1 5.8-.5 6.7 1.4 1.2-1.7-.2-2.2-1.4-2.4-4-4.5-.6-1.6 .2-1.8 .8-1.5 1.4-1.1 3.1-.5 1.1-3.1 1.6-2.7 2.2-2.3z',eyes:[[59.8,60.3,8.4,19.1,-10.3],[71.5,56.2,6.2,19.1,-11]]},
  coral: {label:'Coral',body:'M41 4.2l3.3-.1 2.9 .8 2.9 1.9 2 2.6 1.2 2.8 4.9 21.9 3.1-20.1 1.2-2.3 1.6-1.8 2.1-1.4 2.3-.8 2.4-.3 2.3 .3 2.3 .8 2 1.4 2 2.3 1 2.4 .5 2.8-.3 3.5 3.4 .4 2.3 1.1 2.1 2 1.1 2.3 .2 2.9-1.1 3.1-1.7 2-5.2 3.7-1.1 1.6-.4 1.7 .9 2.3 3.9 3.5 2.5 3 1.7 2.8 1.4 3.4 .9 4 .1 4.1-.6 4-1.2 4.1-2 4-2.2 3.5-3 3.4-3.2 2.9-4 2.9-4.1 2.2-8.6 3.1-8.1 1.1-8.2-.6-7.4-2.4-3.5-1.9-2.8-2.1-2.9-2.9-2-2.9-1.7-3.4-1-3.5-.5-3.4 .1-3.5 2-8.7 0-1.7-1-1.2-2.5-1.1-7.9-.7-2.8-.9-2.8-2.4-1.3-2.9-.2-2.3 .5-2.3 3.4-5.8 .1-5.8 .6-2.3 2-3.4 2.8-2.4 2.4-1 2.3-.3 2.3 .1 2.4 .6 3.3 2.3 5.2 6.7 .4-.3-3.7-17.3 0-3.5 1-3 2.1-2.7 2.5-1.9z',eyes:[[63.7,73.5,8.5,20.1,-10.7],[80.3,67.6,6.7,20,-11.5]]},
  magnet: {body:'M71.9 4.2l1.2-.2 12.1 2.6 .5 .3 .6 1 6.2 35.6 .6 5.8-.1 5.7-.7 5.8-1.5 5.7-2.2 5.8-4.2 7.3-5.5 6.5-6.5 5-7.1 3.4-6.3 1.3-6.3 0-15.2-3.1-5.2-1.8-5.2-3-4.6-4.1-4-5.2-2.9-5.8-2.4-7.8-6.4-36.2 25-9.5 13.1 2.9 .5 .9 6.3 35.3 1.8-3.9 .5-4.7-6.3-36.1 .4-.6z',eyes:[[59.6,82.1,6.1,15.9,-10],[72,77.5,6.1,15.9,-10]]},
  ring: {body:'M48.1 4.3l8-.1 7.8 1.8 7.3 3.5 6.7 5.4 5.2 6.7 4.1 8.3 2.3 8.9 .7 9-1 9.5-2.5 8.9-4.1 8.3-5.3 7.3-6.6 6.1-7.3 4.5-7.8 2.7-8.4 .9-7.2-.8-7.3-2.5-6.7-4.1-5.6-5.3-4.5-6.5-3.5-7.8-2-8.4-.6-8.4 .9-8.9 2.2-8.4 3.5-7.8 4.9-7.2 5.8-6.1 6.3-4.5 7.1-3.3zM50.5 33.8l2.3-.3 1.7 .4 1.6 1.1 2 2.2 1.3 2.8 .8 2.7 .4 3.4-.1 3.3-1.4 6.2-3 5.6-2.2 2.4-2.2 1.6-2.3 1-2.2 .3-1.7-.4-1.6-1.1-2.8-3.7-1.5-5.2-.1-5.5 1.2-5.6 2.4-5 3.6-4z',eyes:[[56.2,84.6,5.3,13.3,-6.8],[71.7,78.8,5.1,13.4,-6.5]]},
  gem: {body:'M57 9.3l2.9-.4 14.9 3.5 19.6 14.1 1 1.4 .6 1.6-.5 2.6-27.1 56.5-1.6 1.8-2.1 .7-15.9-3.4-42.9-30.7-1.3-1.6-.6-1.6 .5-2.6 12-25.2 1.1-1.5 1.5-1z',eyes:[[51.4,42.9,6.7,17.7,-10],[66.1,37.4,6.7,17.7,-10]]},
}
// Legacy shapes stay renderable for Bots that already saved them, while staying out of the picker.
const LEGACY_SHAPES = new Set(['magnet', 'ring', 'gem'])
// Replaced shape keys map cleanly onto active ocean characters so existing Bots never break.
export const SHAPE_ALIASES = Object.freeze({
  star: 'starfish',
  moon: 'dolphin',
  cloud: 'puffer',
  spark: 'squid',
  bear: 'seal',
  puppy: 'narwhal',
  kitty: 'penguin',
  bunny: 'seahorse',
  sprout: 'coral',
  bloom: 'scallop',
  acorn: 'turtle',
  squircle: 'crab',
  gumdrop: 'jellyfish',
  peanut: 'conch',
  saucer: 'manta',
  beacon: 'shark',
  pebbles: 'fish',
  plus: 'lobster',
  zed: 'seal',
  wave: 'octopus',
  hex: 'scallop',
  cushion: 'crab',
  jelly: 'jellyfish',
})
// The picker shows 20 active ocean characters, five to a row (4x5). A Bot with no choice gets
// one of the 19 non-whale marine shapes; the whale stays the Main Bot's.
export const PICKER_SHAPES = Object.keys(CHARACTERS).filter(id => !LEGACY_SHAPES.has(id))
export const PICKER_COLUMNS = 5
export const DEFAULT_SHAPES = [
  'octopus', 'starfish', 'jellyfish', 'crab', 'dolphin',
  'turtle', 'puffer', 'seal', 'penguin', 'shark',
  'manta', 'squid', 'seahorse', 'narwhal', 'scallop',
  'fish', 'conch', 'lobster', 'coral',
]
export const FALLBACK_SHAPE = 'jellyfish'
// The team's first Main Bot, and the plugin's own mark in the sidebar.
export const MAIN_LOOK = Object.freeze({ shape: 'whale', color: 'deepseek' })
// Character colors in picker order. Black, the gradients, and the dull gray and brown
// are never defaults; the user must pick them.
export const CHARACTER_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet', 'magenta', 'gray', 'aurora']
export const DEFAULT_COLORS = CHARACTER_COLORS.filter(color => !['black', 'gray', 'brown'].includes(color) && !GRADIENTS[color])
export const isColor = color => isHex(color) || Object.hasOwn(INKS, color)

// Registered shapes join the characters: `body(paint)` returns SVG markup in a
// `size` box and `eyes` lists the two capsules.
export const SHAPES = {}
for (const [id, character] of Object.entries(CHARACTERS)) {
  const layers = (character.paints ?? [])
    .map(([d, fill, opacity]) => `<path d="${d}" fill="${fill}" fill-opacity="${opacity}"/>`)
    .join('')
  SHAPES[id] = { label: character.label ?? id[0].toUpperCase() + id.slice(1), size: 100, path: character.body, layers, eyes: character.eyes }
}

// The default look comes from the Bot id (FNV-1a, then mulberry32 for the
// color and murmur3's fmix32 for the shape), so it is the same on every device.
export function fnv1a(text) {
  let value = 2166136261
  for (let index = 0; index < text.length; index += 1) value = Math.imul(value ^ text.charCodeAt(index), 16777619)
  return value >>> 0
}
export function defaultColor(id) {
  const t = (fnv1a(id) + 1831565813) | 0
  let n = Math.imul(t ^ (t >>> 15), 1 | t)
  n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
  return DEFAULT_COLORS[Math.floor((((n ^ (n >>> 14)) >>> 0) / 4294967296) * DEFAULT_COLORS.length)]
}
export function defaultShape(id) {
  let value = fnv1a(id) | 0
  value = Math.imul(value ^ (value >>> 16), 73244475)
  value = Math.imul(value ^ (value >>> 13), 3266489909)
  return DEFAULT_SHAPES[((value ^ (value >>> 16)) >>> 0) % DEFAULT_SHAPES.length]
}

// A stored shape or color wins; then the id. With no Bot it is a black gumdrop.
export const colorOf = bot => (isColor(bot?.color) ? bot.color : bot?.id ? defaultColor(String(bot.id)) : 'black')
// Exact registered ids (built-in or custom) take precedence over legacy aliases.
export const resolveShape = id => (typeof id === 'string' && !Object.hasOwn(SHAPES, id) && Object.hasOwn(SHAPE_ALIASES, id) ? SHAPE_ALIASES[id] : id)
export function lookOf(bot) {
  const avatar = bot?.avatar ?? {}
  const stored = resolveShape(avatar.shape)
  return {
    shape: hasShape(stored) ? stored : bot?.id ? defaultShape(String(bot.id)) : FALLBACK_SHAPE,
    image: avatar.image,
    color: colorOf(bot),
  }
}

export const hasShape = id => typeof id === 'string' && Object.hasOwn(SHAPES, resolveShape(id))
export const shapeId = (id) => {
  const resolved = resolveShape(id)
  return typeof resolved === 'string' && Object.hasOwn(SHAPES, resolved) ? resolved : FALLBACK_SHAPE
}
export const shapeOf = id => SHAPES[shapeId(id)]
// `flat` draws the silhouette alone, for masks and selection rings.
export function bodyOf(def, paint, flat = false) {
  if (def.path) return `<g fill-rule="evenodd"><path d="${def.path}" fill="${paint}"/>${flat ? '' : def.layers}</g>`
  try { return def.body(paint) } catch { return '' }
}
const eyeMarkup = ([cx, cy, w, h, tilt]) => `<g transform="translate(${cx} ${cy}) rotate(${tilt})"><rect class="bt-eye" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${w / 2}"/></g>`
// A mask covering three boxes, so a bob or squash never clips the body at the edge.
export const maskBox = size => `maskUnits="userSpaceOnUse" x="${-size}" y="${-size}" width="${size * 3}" height="${size * 3}"`
export const holes = (def, eyes) => `<rect x="${-def.size}" y="${-def.size}" width="${def.size * 3}" height="${def.size * 3}" fill="#fff"/>${eyes}`

// MASK_ID stands for each mark's own mask id: a duplicate id resolves to its first
// copy, which stops painting once that copy unmounts or sits in a hidden subtree.
export const MASK_ID = '%MASK%'
let markSerial = 0
export const nextMarkSerial = () => (markSerial += 1)
const MAX_MARKUP_CACHE = 256
const MAX_MASK_CACHE = 128

export const markupCache = new Map()
export function characterMarkup(shape, color) {
  const resolved = shapeId(shape)
  const key = `${resolved}|${color}`
  let markup = lruGet(markupCache, key)
  if (markup === undefined) {
    const def = SHAPES[resolved]
    // The flat art is the rest pose; a mark that moves is drawn by the avatar engine
    // (avatar/), so the eyes here never change.
    const eyes = `<g class="bt-eyes" fill="#000">${def.eyes.map(eyeMarkup).join('')}</g>`
    const stops = GRADIENTS[color]
    const gradient = stops ? `<linearGradient id="${MASK_ID}g" gradientUnits="userSpaceOnUse" x1="18" y1="10" x2="78" y2="92">${stops.map(([offset, value]) => `<stop offset="${offset}" stop-color="${value}"/>`).join('')}</linearGradient>` : ''
    const body = `<g mask="url(#${MASK_ID})">${bodyOf(def, stops ? `url(#${MASK_ID}g)` : inkFill(color))}</g>`
    markup = `<defs>${gradient}<mask id="${MASK_ID}" ${maskBox(def.size)}>${holes(def, eyes)}</mask></defs><g class="bt-b">${def.wrap ? `<g transform="${def.wrap}">${body}</g>` : body}</g>`
    lruSet(markupCache, key, markup, MAX_MARKUP_CACHE)
  }
  return markup
}
const svgUrl = (inner, size) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${inner}</svg>`)}")`
export const maskCache = new Map()
export function maskOf(shape) {
  const resolved = shapeId(shape)
  let mask = lruGet(maskCache, resolved)
  if (mask === undefined) {
    const def = SHAPES[resolved]
    const body = `<g mask="url(#e)">${bodyOf(def, '#000', true)}</g>`
    mask = svgUrl(`<mask id="e" ${maskBox(def.size)}>${holes(def, def.eyes.map(eyeMarkup).join('').replaceAll('class="bt-eye"', 'fill="#000"'))}</mask>${def.wrap ? `<g transform="${def.wrap}">${body}</g>` : body}`, def.size)
    lruSet(maskCache, resolved, mask, MAX_MASK_CACHE)
  }
  return mask
}
let shapeRev = 0
export const shapeRevision = () => shapeRev
export const bumpShapeRevision = () => { shapeRev += 1 }

export const DEFAULT_MASK = maskOf(FALLBACK_SHAPE)

/** Standalone SVG for a built-in character with concrete hex fills (no CSS variables). */
export function characterStandaloneSvg(shape, color, { dark = false, size = 32 } = {}) {
  const def = SHAPES[shapeId(shape)]
  const stops = GRADIENTS[color]
  const gradient = stops
    ? `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="18" y1="10" x2="78" y2="92">${stops.map(([offset, value]) => `<stop offset="${offset}" stop-color="${value}"/>`).join('')}</linearGradient>`
    : ''
  const fill = stops
    ? 'url(#g)'
    : isHex(color)
      ? color
      : (INKS[inkName(color)] ?? INKS.gray)[dark ? 1 : 0]
  const eyes = `<g fill="#000">${def.eyes.map(eyeMarkup).join('').replaceAll('class="bt-eye"', 'fill="#000"')}</g>`
  const body = `<g mask="url(#m)">${bodyOf(def, fill)}</g>`
  const wrapped = def.wrap ? `<g transform="${def.wrap}">${body}</g>` : body
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${def.size} ${def.size}"><defs>${gradient}<mask id="m" ${maskBox(def.size)}>${holes(def, eyes)}</mask></defs>${wrapped}</svg>`
}
