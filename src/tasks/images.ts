import path from 'node:path'
import fs from 'node:fs'
import fg from 'fast-glob'
import pLimit from 'p-limit'
import { inferTypeFromPath } from '../presets.js'
import type { AppConfig } from '../config.js'
import { toktxEncode } from '../encoders/toktx.js'

export interface ImagesTaskOpts {
    type?: string // optional override e.g. 'normal' | 'baseColor'
    silent?: boolean // disable verbose output
}

export async function compressImages(cfg: AppConfig, opts: ImagesTaskOpts = {}) {
    const files = await fg(cfg.input, { onlyFiles: true})
    await fs.promises.mkdir(cfg.outDir, { recursive: true })
    
    const limit = pLimit(Math.max(1, (cfg.threads || 0) || 8))

    const results = await Promise.allSettled(files.map((inFile) => limit(async () => {
        const textType = (opts.type as any) ?? inferTypeFromPath(inFile)
        const preset = (cfg.byType[textType] ?? cfg.default) as any

        const outName = path.basename(inFile).replace(/\.(png|jpe?g|tga|exr|hdr)$/i, '') + '.ktx2'
        const outFile = path.join(cfg.outDir, outName)

        await toktxEncode({
            ...preset,
            mipmaps: cfg.mipmaps,
            threads: cfg.threads,
            silent: opts.silent,
            outFile,
            inFile
        })
        return { inFile, outFile, textType }
    })))

    const ok = results.filter(r => r.status === 'fulfilled').length
    const bad = results.length - ok

    return { total: results.length, ok, bad}
}