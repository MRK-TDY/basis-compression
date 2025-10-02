import { execa } from 'execa'

export type EncodeParams = 
    | { mode: 'etc1s'; clevel: number; qlevel: number }
    | { mode: 'uastc'; uastcLevel?: number; uastcRdo?: boolean; uastcRdoQ?: number; rdoLambda?: number; rdoBlockScale?: number; rdoDictionarySize?: number }

export type ToktxOptions = EncodeParams & {
    srgb?: boolean;
    mipmaps?: boolean;
    threads?: number;
    zstd?: number;
    silent?: boolean;
    outFile: string;
    inFile: string;
}

export async function toktxEncode(opts: ToktxOptions) {
    const args: string[] = ['--t2']

    // Verbose output (default enabled, disabled with silent option)
    if (!opts.silent) args.push('--verbose')

    // Mipmaps
    if (opts.mipmaps) args.push('--genmipmap')

    // Threads
    if (typeof opts.threads === 'number') {
        args.push('--threads', String(opts.threads))
    }

    // SRGB / Linear hint
    // If you know the asset is sRGB (baseColor/emissive), hint that.
    // Otherwise, stick to linear data maps (normal/metallic/roughness/ao).
    if (opts.srgb === true) {
        // Assign sRGB transfer function for KTX2 metadata (avoids wrong sampling in some pipelines)
        args.push('--assign_oetf', 'srgb')
    } else {
        args.push('--assign_oetf', 'linear')
    }

    // Mode-specific params
    if (opts.mode === 'etc1s') {
        args.push('--encode', 'etc1s')
        if (opts.clevel !== undefined) args.push('--clevel', String(opts.clevel)) // 0-5
        if (opts.qlevel !== undefined) args.push('--qlevel', String(opts.qlevel)) // 1-255
    } else {
        // UASTC
        const lvl = opts.uastcLevel ?? 2 // 0-4 (0 fastest, 4 slowest/best)
        args.push('--encode', 'uastc')
        args.push('--uastc_quality', String(lvl))
        if (opts.uastcRdo) {
            // Use rdoLambda if provided, otherwise uastcRdoQ, otherwise default
            const rdoLambda = opts.rdoLambda ?? opts.uastcRdoQ ?? 1.0
            args.push('--uastc_rdo_l', String(rdoLambda))
            if (opts.rdoBlockScale !== undefined) args.push('--uastc_rdo_b', String(opts.rdoBlockScale))
            if (opts.rdoDictionarySize !== undefined) args.push('--uastc_rdo_d', String(opts.rdoDictionarySize))
        }
    }

    // Zstd container compression (applies for both ETC1S and UASTC)
    if (typeof opts.zstd === 'number') {
        args.push('--zcmp', String(opts.zstd))
    }

    // I/O
    args.push(opts.outFile, opts.inFile)
    console.log('\n> toktx', args.map(a => a.includes(' ') ? `"${a}"` : a).join(' '), '\n')
    await execa('toktx', args, { stdio: 'inherit' })
}
