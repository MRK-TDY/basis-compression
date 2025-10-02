export type TextureType = 
    | 'baseColor' | 'emissive' | 'normal'
    | 'metalrough' | 'occlusion' | 'generic'

export const TYPES: TextureType[] = [
    'baseColor', 'emissive', 'normal',
    'metalrough', 'occlusion', 'generic'
]

export function inferTypeFromPath(path: string): TextureType {
    const p = path.toLowerCase()
    if (p.includes('base') || p.includes('albedo') || p.includes('basecolor') || p.includes('color') || p.endsWith('_bc.png')) return 'baseColor'
    if (p.includes('emissive') || p.includes('emit')) return 'emissive'
    if (p.includes('normal') || p.endsWith('_n.png')) return 'normal'
    if (p.includes('rough') || p.includes('metal') || p.includes('mr') || p.includes('orm')) return 'metalrough'
    if (p.includes('ao') ||p.includes('occlusion')) return 'occlusion'
    return 'generic'
}