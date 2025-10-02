#!/usr/bin/env node

import yargs, { hide } from 'yargs'
import { hideBin } from 'yargs/helpers'
import chalk from 'chalk'
import ora from 'ora'
import { loadConfig } from './config.js'
import { compressImages } from './tasks/images.js'

const y = yargs(hideBin(process.argv))

y.command('images', 'Compress standalone images to KTX2', (cmd) =>
    cmd
    .option('type', { type: 'string', describe: 'Texture type override (baseColor|emissive|normal|metalrough|occlusion|generic)' })
    .option('silent', { type: 'boolean', describe: 'Disable verbose output from toktx', default: false }),
    async (argv) => {
        const cfg = loadConfig()
        const spinner = ora('Compressing images...').start()
        try {
            const res = await compressImages(cfg, { 
                type: argv.type as string | undefined,
                silent: argv.silent as boolean
            })
            spinner.succeed(`Done: ${chalk.green(res.ok)} ok, ${res.bad ? chalk.red(res.bad) + ' failed' : '0 failed'}`)            
        } catch (err: any) {
            spinner.fail('Image compression failed')
            console.error(err?.stderr || err)
            process.exit(1)
        }
    })

y.demandCommand(1).help().strict().argv
