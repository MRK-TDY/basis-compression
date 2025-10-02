# Basis Compression CLI

A TypeScript CLI tool for compressing images to KTX2 format using the Basis Universal codec via `toktx`. This tool provides configuration-driven texture compression with support for different compression presets based on texture types.

## Features

- **Modern KTX2 compression** using the latest `toktx` API
- **Texture-type aware** compression with dedicated presets for different material maps
- **Configurable compression** settings via JSON configuration
- **ETC1S and UASTC** compression modes support
- **Verbose output** control for debugging
- **Automatic texture type** inference from filenames
- **Batch processing** with configurable thread limits

## Prerequisites

Before using this tool, you need to install the required dependencies:

### KTX-Software (Required)

This tool requires the `toktx` command-line utility from KTX-Software. Choose one of the installation methods below:

#### Download Pre-built Binaries (Recommended)
Download the latest release from the official repository:
**[KTX-Software Releases](https://github.com/KhronosGroup/KTX-Software/releases)**

After downloading, ensure the `toktx` executable is in your system's PATH.

#### Build from Source
```bash
git clone https://github.com/KhronosGroup/KTX-Software.git
cd KTX-Software
mkdir build && cd build
cmake ..
make
```

> **Note:** Some Linux distributions may have KTX-Software available in their package repositories. Check your distribution's package manager, but the official releases above are recommended for the latest version.

### Node.js (Required)
- **Node.js 18+** (for ES modules support)
- **npm** or **yarn** for package management

### Verify Installation
To verify that all dependencies are properly installed:

```bash
# Check toktx is available
toktx --version

# Check Node.js version
node --version
```

## Installation

```bash
npm install
npm run build
```

## Usage

### Basic Usage

```bash
# Compress all images using configuration presets
npm run images

# Compress with verbose output (default)
npm run images

# Compress silently
npm run images -- --silent

# Override texture type for all images
npm run images -- --type baseColor
```

### Development

```bash
# Run directly with ts-node
npm run dev -- images --help
```

## Configuration

The tool uses `basis.config.json` for compression settings:

```json
{
  "input": ["assets/**/*.{png,jpg,jpeg,tga,exr,hdr}"],
  "outDir": "dist/textures",
  "mipmaps": true,
  "threads": 0,
  "format": "ktx2",
  "default": {
    "mode": "uastc",
    "zstd": 18,
    "uastcLevel": 2,
    "uastcRdo": true,
    "uastcRdoQ": 1.5,
    "srgb": true
  },
  "byType": {
    "baseColor": { 
      "srgb": true, 
      "mode": "uastc", 
      "uastcLevel": 4, 
      "uastcRdo": true, 
      "rdoLambda": 0.5, 
      "rdoBlockScale": 128, 
      "zstd": 22 
    },
    "normal": { 
      "srgb": false, 
      "mode": "uastc", 
      "uastcLevel": 4, 
      "uastcRdo": true, 
      "rdoLambda": 0.125, 
      "rdoBlockScale": 150, 
      "rdoDictionarySize": 65536, 
      "zstd": 22 
    }
  }
}
```

### Configuration Options

- **`input`**: Glob patterns for input image files
- **`outDir`**: Output directory for compressed textures
- **`mipmaps`**: Generate mipmaps automatically
- **`threads`**: Number of compression threads (0 = auto)
- **`format`**: Output format (currently only "ktx2")
- **`default`**: Default compression preset
- **`byType`**: Texture-specific compression presets

### Compression Modes

#### UASTC (High Quality)
- **`uastcLevel`**: Quality level (0-4, higher = better quality)
- **`uastcRdo`**: Enable rate distortion optimization
- **`rdoLambda`**: RDO lambda value (0.001-10.0)
- **`rdoBlockScale`**: RDO block scale (1.0-300.0)
- **`rdoDictionarySize`**: RDO dictionary size (64-65536)

#### ETC1S (Smaller Size)
- **`clevel`**: Compression level (0-5)
- **`qlevel`**: Quality level (1-255)

#### Common Options
- **`srgb`**: Whether texture data is in sRGB color space
- **`zstd`**: Zstandard compression level (1-22)

## Texture Type Detection

The tool automatically detects texture types from filenames:

- **baseColor**: `*color*`, `*diffuse*`, `*albedo*`
- **normal**: `*normal*`, `*norm*`
- **metalrough**: `*metallic*`, `*roughness*`, `*metalrough*`
- **occlusion**: `*occlusion*`, `*ao*`, `*ambient*`
- **emissive**: `*emissive*`, `*emission*`
- **generic**: Everything else

## CLI Options

```bash
npm run images [options]

Options:
  --type <type>    Override texture type (baseColor|emissive|normal|metalrough|occlusion|generic)
  --silent         Disable verbose output from toktx
  --help           Show help information
```

## Project Structure

```
├── src/
│   ├── cli.ts              # CLI entry point
│   ├── config.ts           # Configuration loading and validation
│   ├── presets.ts          # Texture type inference
│   ├── encoders/
│   │   └── toktx.ts        # toktx wrapper
│   └── tasks/
│       └── images.ts       # Image processing logic
├── assets/                 # Input images
├── dist/                   # Compiled JavaScript + output textures
├── basis.config.json       # Compression configuration
└── package.json
```

## Development

### Building
```bash
npm run build
```

### Type Checking
```bash
npx tsc --noEmit
```

### Testing Configuration
```bash
# Test configuration loading
node -e "import('./dist/config.js').then(m => console.log(JSON.stringify(m.loadConfig(), null, 2)))"
```

## Examples

### High-Quality Game Assets
```json
{
  "byType": {
    "baseColor": {
      "mode": "uastc",
      "uastcLevel": 4,
      "uastcRdo": true,
      "rdoLambda": 0.5,
      "zstd": 22,
      "srgb": true
    }
  }
}
```

### Web-Optimized Assets
```json
{
  "default": {
    "mode": "etc1s",
    "clevel": 3,
    "qlevel": 180,
    "zstd": 18
  }
}
```

## Troubleshooting

### Common Issues

1. **"toktx command not found"**
   - Install KTX-Software tools
   - Ensure `toktx` is in your PATH

2. **"Unknown file extension .ts"**
   - Use `npm run dev` instead of direct `ts-node`
   - Ensure ES modules are properly configured

3. **Zod validation errors**
   - Check your `basis.config.json` syntax
   - Ensure all required fields are present

### Debug Mode

Use verbose output to see exact `toktx` commands:
```bash
npm run images  # verbose by default
```

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Author

**A. Reyes** (alejo.reyes@mrkite.io)  
*Developed with assistance from GitHub Copilot*

## License

MIT

---

Built with TypeScript and the Basis Universal codec.