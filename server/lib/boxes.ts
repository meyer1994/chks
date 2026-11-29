import { BOX_COUNT } from '../../shared/utils/boxes'

export type BoxChange = [n: number, state: number]

const state: [number, number][] = Array.from({ length: BOX_COUNT }, (_, n) => [n, 0])

export const getAll = () => Array.from(state)
export const setBox = ([n, value]: BoxChange) => state[n] = [n, value]
