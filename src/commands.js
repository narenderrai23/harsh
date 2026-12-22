import { useEffect, useRef } from 'react'

// A tiny command channel: the keyboard controller asks components to do things
// (play music, open the reel, press the heart) without holding references to them.
const channel = new EventTarget()

export function send(name, detail) {
  channel.dispatchEvent(new CustomEvent(name, { detail }))
}

export function listen(name, handler) {
  const wrapped = (event) => handler(event.detail)
  channel.addEventListener(name, wrapped)
  return () => channel.removeEventListener(name, wrapped)
}

export function useCommand(name, handler) {
  const latest = useRef(handler)
  useEffect(() => { latest.current = handler })
  useEffect(() => listen(name, (detail) => latest.current?.(detail)), [name])
}

// Live snapshot of the music player, kept up to date by MusicPlayer.
export const music = { playing: false, index: 0, expanded: false, muted: false }
