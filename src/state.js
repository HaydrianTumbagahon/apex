import { useSyncExternalStore } from 'react'
import { shots } from './data/shots.js'
import { shotToPose } from './scene/rigMath.js'

const storeKey = Symbol.for('apex.mode-store')
const store = globalThis[storeKey] ?? (globalThis[storeKey] = {
	state: null,
	subscribers: new Set(),
})

if (!store.state) {
	const heroShot = shots.find((shot) => shot.id === 'hero')
	store.state = {
		lightLevel: 0,
		measure: 0,
		modelReady: false,
		partNames: [],
		pose: { theta: 270, phi: 6, dist: 1.0, tx: 0, ty: 0.06, tz: 0, offsetX: 0 },
		scrollPose: shotToPose(heroShot),
		mode: 'intro',
		setMode(mode) {
			store.state.mode = mode
			store.subscribers.forEach((subscriber) => subscriber())
		},
	}
}

export const state = store.state

export function subscribe(subscriber) {
	store.subscribers.add(subscriber)
	return () => store.subscribers.delete(subscriber)
}

export function useMode() {
	return useSyncExternalStore(subscribe, () => state.mode, () => state.mode)
}