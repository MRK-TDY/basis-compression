import fs from 'node:fs'
import path from 'node:path'
import { z } from 'zod'

const PresetEtc1s = z.object({
    mode: z.literal('etc1s'),
    clevel: z.number().optional(),
    qlevel: z.number().optional(),
    zstd: z.number().optional(),
    srgb: z.boolean().optional()
})

const PresetUastc = z.object({
    mode: z.literal('uastc'),
    uastcLevel: z.number().optional(),
    uastcRdo: z.boolean().optional(),
    uastcRdoQ: z.number().optional(),
    rdoLambda: z.number().optional(),
    rdoBlockScale: z.number().optional(),
    rdoDictionarySize: z.number().optional(),
    zstd: z.number().optional(),
    srgb: z.boolean().optional()
})

const Preset = z.union([PresetEtc1s, PresetUastc])

const ConfigSchema = z.object({
    input: z.array(z.string()),
    outDir: z.string(),
    mipmaps: z.boolean().default(true),
    threads: z.number().default(0),
    format: z.literal('ktx2').default('ktx2'),
    default: Preset,
    byType: z.record(z.string(), Preset).default({})
})

export type AppConfig = z.infer<typeof ConfigSchema>

export function loadConfig(cwd = process.cwd()): AppConfig {
    const file = path.join(cwd, 'basis.config.json')
    const raw = fs.readFileSync(file, 'utf-8')
    const json = JSON.parse(raw)
    return ConfigSchema.parse(json)
}

export type Preset = z.infer<typeof Preset>