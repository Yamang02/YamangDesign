// Source data transcribed from the existing Palette and Style catalogues; generated scale and resolved token values retain their current behavior.
export const migratedFoundationSourceData = {
  "palettes": {
    "default": {
      "id": "default",
      "displayName": "Default",
      "category": "default",
      "description": "YamangDesign 브랜드 기반 기본 배색",
      "subname": "YamangDesign 기본 배색",
      "colors": {
        "primary": "#5F9070",
        "secondary": "#4F8060",
        "accent": "#2F6040",
        "sub": "#A8E6C7"
      },
      "bgStrategy": "light",
      "contrast": "normal"
    },
    "spring-cream-soda-01": {
      "id": "spring-cream-soda-01",
      "displayName": "봄빛 크림소다",
      "category": "natural",
      "description": "요비요헤이_팔레트 봄빛 크림소다",
      "subname": "봄빛 크림소다",
      "colors": {
        "primary": "#E94E70",
        "secondary": "#72333E",
        "accent": "#C2D95C",
        "sub": "#F7C9DD"
      },
      "bgStrategy": "light",
      "contrast": "normal"
    },
    "oriental-chinese-restaurant-01": {
      "id": "oriental-chinese-restaurant-01",
      "displayName": "오리엔탈 중화반점",
      "category": "pop",
      "description": "요비요헤이_팔레트 오리엔탈 중화반점",
      "subname": "오리엔탈 중화반점",
      "colors": {
        "primary": "#E72D29",
        "secondary": "#FFE329",
        "accent": "#00A63C",
        "sub": "#002C2B"
      },
      "bgStrategy": "light",
      "contrast": "normal",
      "semanticMapping": {
        "bg": {
          "base": {
            "scale": "secondary",
            "step": 400
          },
          "subtle": {
            "scale": "secondary",
            "step": 200
          },
          "surfaceLow": {
            "scale": "secondary",
            "step": 400
          },
          "surface": {
            "scale": "secondary",
            "step": 500
          },
          "surfaceHigh": {
            "scale": "secondary",
            "step": 600
          },
          "surfaceBrand": {
            "scale": "secondary",
            "step": 600
          },
          "elevated": {
            "scale": "secondary",
            "step": 100
          },
          "muted": {
            "scale": "secondary",
            "step": 900
          }
        },
        "text": {
          "primary": {
            "scale": "primary",
            "step": 900
          },
          "secondary": {
            "scale": "primary",
            "step": 800
          },
          "muted": {
            "scale": "primary",
            "step": 700
          }
        },
        "border": {
          "default": {
            "scale": "primary",
            "step": 700
          },
          "subtle": {
            "scale": "primary",
            "step": 600
          },
          "focus": {
            "scale": "primary",
            "step": 400
          },
          "accent": {
            "scale": "primary",
            "step": 500
          }
        }
      }
    },
    "bauhaus-classic": {
      "id": "bauhaus-classic",
      "displayName": "Bauhaus Classic",
      "category": "historical",
      "description": "Bauhaus (1919-33) 대표 배색",
      "subname": "Bauhaus",
      "colors": {
        "primary": "#E63329",
        "secondary": "#F5C518",
        "accent": "#1A3C8F"
      },
      "bgStrategy": "light",
      "contrast": "normal",
      "recommendedForStyles": [
        "minimal",
        "brutalism"
      ]
    },
    "art-deco-gold": {
      "id": "art-deco-gold",
      "displayName": "Art Deco Gold",
      "category": "historical",
      "description": "Art Deco (1920-30s) 대표 배색",
      "subname": "Art Deco",
      "colors": {
        "primary": "#C5A55A",
        "secondary": "#1B1B1B",
        "accent": "#2A6B5E"
      },
      "bgStrategy": "light",
      "contrast": "normal",
      "recommendedForStyles": [
        "minimal"
      ]
    },
    "swiss-mono": {
      "id": "swiss-mono",
      "displayName": "Swiss Monochrome",
      "category": "historical",
      "description": "Swiss/International(1950s) 대표 배색",
      "subname": "Swiss/Int'l",
      "colors": {
        "primary": "#E52320",
        "secondary": "#333333",
        "accent": "#FFFFFF"
      },
      "bgStrategy": "light",
      "contrast": "normal",
      "recommendedForStyles": [
        "minimal",
        "brutalism"
      ]
    },
    "vaporwave-neon": {
      "id": "vaporwave-neon",
      "displayName": "Vaporwave Neon",
      "category": "historical",
      "description": "Vaporwave(2010s) 대표 배색",
      "subname": "Vaporwave",
      "colors": {
        "primary": "#FF71CE",
        "secondary": "#B967FF",
        "accent": "#01CDFE"
      },
      "bgStrategy": "dark",
      "contrast": "normal",
      "recommendedForStyles": [
        "glassmorphism"
      ]
    },
    "memphis-pop": {
      "id": "memphis-pop",
      "displayName": "Memphis Pop",
      "category": "historical",
      "description": "Memphis(1980s) 대표 배색",
      "subname": "Memphis",
      "colors": {
        "primary": "#FF6F61",
        "secondary": "#FFD700",
        "accent": "#00CED1"
      },
      "bgStrategy": "light",
      "contrast": "normal",
      "recommendedForStyles": [
        "brutalism"
      ]
    }
  },
  "styles": {
    "minimal": {
      "metadata": {
        "era": "2010s",
        "origin": "digital product design",
        "characteristics": [
          "flat surfaces",
          "subtle shadows",
          "clean lines"
        ],
        "description": "flat surfaces, subtle shadows, clean lines"
      }
    },
    "neumorphism": {
      "metadata": {
        "era": "2019-",
        "origin": "UI concept",
        "characteristics": [
          "soft extrusion",
          "monochrome surfaces",
          "tactile depth"
        ],
        "description": "soft extrusion, monochrome surfaces, tactile depth"
      },
      "preferredBgStrategies": [
        "colored"
      ]
    },
    "brutalism": {
      "metadata": {
        "era": "2010s-",
        "origin": "web design",
        "characteristics": [
          "raw aesthetic",
          "high contrast",
          "bold borders"
        ],
        "description": "raw aesthetic, high contrast, bold borders"
      }
    },
    "glassmorphism": {
      "metadata": {
        "era": "2020-",
        "origin": "UI trend",
        "characteristics": [
          "frosted glass",
          "transparency",
          "layered depth"
        ],
        "description": "frosted glass, transparency, layered depth"
      },
      "preferredBgStrategies": [
        "dark",
        "colored"
      ],
      "incompatibleBgStrategies": [
        "light"
      ]
    }
  },
  "scales": {
    "default": {
      "primary": {
        "50": "#E6EFE9",
        "100": "#D7E4DB",
        "200": "#B8D0C0",
        "300": "#99BCA5",
        "400": "#7AA88A",
        "500": "#5F9070",
        "600": "#4B7158",
        "700": "#365340",
        "800": "#223428",
        "900": "#0E1510"
      },
      "secondary": {
        "50": "#D2E3D8",
        "100": "#C2D9CA",
        "200": "#A2C6AF",
        "300": "#83B293",
        "400": "#639F78",
        "500": "#4F8060",
        "600": "#3C6048",
        "700": "#284131",
        "800": "#152119",
        "900": "#010201"
      },
      "accent": {
        "50": "#A3D2B3",
        "100": "#92C9A5",
        "200": "#6FB989",
        "300": "#51A46E",
        "400": "#408257",
        "500": "#2F6040",
        "600": "#1E3E29",
        "700": "#0D1C12",
        "800": "#000000",
        "900": "#000000"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#F7FDFA",
        "400": "#D0F1E1",
        "500": "#A8E6C7",
        "600": "#80DBAE",
        "700": "#59CF94",
        "800": "#37BE7B",
        "900": "#2B9761"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "spring-cream-soda-01": {
      "primary": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FAD6DE",
        "300": "#F4A9B9",
        "400": "#EF7B95",
        "500": "#E94E70",
        "600": "#E3214B",
        "700": "#BA173B",
        "800": "#8D112C",
        "900": "#5F0C1E"
      },
      "secondary": {
        "50": "#DBAFB7",
        "100": "#D39EA7",
        "200": "#C47A87",
        "300": "#B45767",
        "400": "#954351",
        "500": "#72333E",
        "600": "#4F232B",
        "700": "#2C1318",
        "800": "#080405",
        "900": "#000000"
      },
      "accent": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#F0F6D8",
        "300": "#E1ECAF",
        "400": "#D1E385",
        "500": "#C2D95C",
        "600": "#B3CF33",
        "700": "#90A827",
        "800": "#6D7F1D",
        "900": "#495514"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FEF5F9",
        "500": "#F7C9DD",
        "600": "#F09DC1",
        "700": "#EA70A5",
        "800": "#E34489",
        "900": "#D51F6E"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "oriental-chinese-restaurant-01": {
      "primary": {
        "50": "#FEF8F7",
        "100": "#FCE1E0",
        "200": "#F6B4B3",
        "300": "#F18785",
        "400": "#EC5A57",
        "500": "#E72D29",
        "600": "#C71A16",
        "700": "#991411",
        "800": "#6B0E0C",
        "900": "#3D0807"
      },
      "secondary": {
        "50": "#FFFFFF",
        "100": "#FFFEF5",
        "200": "#FFF7C2",
        "300": "#FFF08F",
        "400": "#FFEA5C",
        "500": "#FFE329",
        "600": "#F5D500",
        "700": "#C2A900",
        "800": "#8F7C00",
        "900": "#5C5000"
      },
      "accent": {
        "50": "#8DFFB6",
        "100": "#73FFA6",
        "200": "#40FF85",
        "300": "#0DFF64",
        "400": "#00D94E",
        "500": "#00A63C",
        "600": "#00732A",
        "700": "#004017",
        "800": "#000D05",
        "900": "#000000"
      },
      "sub": {
        "50": "#13FFFA",
        "100": "#00F8F2",
        "200": "#00C5C1",
        "300": "#00928F",
        "400": "#005F5D",
        "500": "#002C2B",
        "600": "#000000",
        "700": "#000000",
        "800": "#000000",
        "900": "#000000"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "bauhaus-classic": {
      "primary": {
        "50": "#FEF7F6",
        "100": "#FBE1E0",
        "200": "#F6B6B2",
        "300": "#F18A84",
        "400": "#EB5F57",
        "500": "#E63329",
        "600": "#C52017",
        "700": "#971912",
        "800": "#6A110C",
        "900": "#3C0A07"
      },
      "secondary": {
        "50": "#FFFCF4",
        "100": "#FDF6DC",
        "200": "#FBEAAB",
        "300": "#F9DE7A",
        "400": "#F7D149",
        "500": "#F5C518",
        "600": "#D1A609",
        "700": "#A07F07",
        "800": "#6F5805",
        "900": "#3E3103"
      },
      "accent": {
        "50": "#A1B7EE",
        "100": "#8BA7EA",
        "200": "#6086E2",
        "300": "#3565DA",
        "400": "#224EBA",
        "500": "#1A3C8F",
        "600": "#122A64",
        "700": "#0A1839",
        "800": "#02060E",
        "900": "#000000"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FBE1E0",
        "600": "#F5B5B3",
        "700": "#EF8A86",
        "800": "#EA5E58",
        "900": "#E4322B"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "art-deco-gold": {
      "primary": {
        "50": "#FFFFFF",
        "100": "#FAF7F1",
        "200": "#EDE3CB",
        "300": "#E0CEA5",
        "400": "#D2BA80",
        "500": "#C5A55A",
        "600": "#AF8D3D",
        "700": "#896E30",
        "800": "#635023",
        "900": "#3D3216"
      },
      "secondary": {
        "50": "#8E8E8E",
        "100": "#818181",
        "200": "#686868",
        "300": "#4E4E4E",
        "400": "#353535",
        "500": "#1B1B1B",
        "600": "#010101",
        "700": "#000000",
        "800": "#000000",
        "900": "#000000"
      },
      "accent": {
        "50": "#A1DACE",
        "100": "#8ED3C5",
        "200": "#6AC4B2",
        "300": "#47B49E",
        "400": "#38907E",
        "500": "#2A6B5E",
        "600": "#1C463E",
        "700": "#0D221E",
        "800": "#000000",
        "900": "#000000"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FAF7F1",
        "600": "#EDE2CB",
        "700": "#DFCCA6",
        "800": "#D2B780",
        "900": "#C4A15B"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "swiss-mono": {
      "primary": {
        "50": "#FDEEEE",
        "100": "#FAD7D7",
        "200": "#F5AAA9",
        "300": "#F07D7B",
        "400": "#EA504E",
        "500": "#E52320",
        "600": "#BC1816",
        "700": "#8E1311",
        "800": "#610D0B",
        "900": "#330706"
      },
      "secondary": {
        "50": "#A6A6A6",
        "100": "#999999",
        "200": "#808080",
        "300": "#666666",
        "400": "#4D4D4D",
        "500": "#333333",
        "600": "#1A1A1A",
        "700": "#000000",
        "800": "#000000",
        "900": "#000000"
      },
      "accent": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FFFFFF",
        "600": "#E6E6E6",
        "700": "#CCCCCC",
        "800": "#B3B3B3",
        "900": "#999999"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FAD7D7",
        "600": "#F4AAAA",
        "700": "#EF7C7C",
        "800": "#E94F4F",
        "900": "#E32222"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "vaporwave-neon": {
      "primary": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFD7F1",
        "400": "#FFA4E0",
        "500": "#FF71CE",
        "600": "#FF3EBC",
        "700": "#FF0BAB",
        "800": "#D7008D",
        "900": "#A4006B"
      },
      "secondary": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#E8CDFF",
        "400": "#D09AFF",
        "500": "#B967FF",
        "600": "#A234FF",
        "700": "#8A01FF",
        "800": "#6F00CD",
        "900": "#53009A"
      },
      "accent": {
        "50": "#E6FAFF",
        "100": "#CCF5FF",
        "200": "#99EBFF",
        "300": "#67E1FE",
        "400": "#34D7FE",
        "500": "#01CDFE",
        "600": "#01A4CB",
        "700": "#017B98",
        "800": "#005266",
        "900": "#002933"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FFFFFF",
        "600": "#E6E6E6",
        "700": "#CCCCCC",
        "800": "#B3B3B3",
        "900": "#999999"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    },
    "memphis-pop": {
      "primary": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFAFA",
        "300": "#FFCCC7",
        "400": "#FF9D94",
        "500": "#FF6F61",
        "600": "#FF412E",
        "700": "#FA1600",
        "800": "#C71200",
        "900": "#940D00"
      },
      "secondary": {
        "50": "#FFFBE5",
        "100": "#FFF7CC",
        "200": "#FFEF99",
        "300": "#FFE766",
        "400": "#FFDF33",
        "500": "#FFD700",
        "600": "#CCAC00",
        "700": "#998100",
        "800": "#665600",
        "900": "#332B00"
      },
      "accent": {
        "50": "#B7FEFF",
        "100": "#9EFEFF",
        "200": "#6BFDFF",
        "300": "#38FCFF",
        "400": "#05FBFF",
        "500": "#00CED1",
        "600": "#009C9E",
        "700": "#00696B",
        "800": "#003738",
        "900": "#000505"
      },
      "sub": {
        "50": "#FFFFFF",
        "100": "#FFFFFF",
        "200": "#FFFFFF",
        "300": "#FFFFFF",
        "400": "#FFFFFF",
        "500": "#FFFFFF",
        "600": "#E6E6E6",
        "700": "#CCCCCC",
        "800": "#B3B3B3",
        "900": "#999999"
      },
      "neutral": {
        "50": "#F9FAFB",
        "100": "#F3F4F6",
        "200": "#E5E7EB",
        "300": "#D1D5DB",
        "400": "#9CA3AF",
        "500": "#6B7280",
        "600": "#4B5563",
        "700": "#374151",
        "800": "#1F2937",
        "900": "#111827"
      }
    }
  },
  "semantic": {
    "default": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F0F4F3",
      "--ds-color-bg-surface-brand": "#E6EFE9",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#FFFFFF",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#5F9070",
      "--ds-color-action-primary-default": "#5F9070",
      "--ds-color-action-primary-hover": "#4B7158",
      "--ds-color-action-primary-active": "#365340",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#5F9070"
    },
    "spring-cream-soda-01": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F8F0F3",
      "--ds-color-bg-surface-brand": "#FFFFFF",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#FFFFFF",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#E94E70",
      "--ds-color-action-primary-default": "#E94E70",
      "--ds-color-action-primary-hover": "#E3214B",
      "--ds-color-action-primary-active": "#BA173B",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#E94E70"
    },
    "oriental-chinese-restaurant-01": {
      "--ds-color-bg-base": "#FFEA5C",
      "--ds-color-bg-subtle": "#FFF7C2",
      "--ds-color-bg-surface": "#FFE329",
      "--ds-color-bg-surface-brand": "#F5D500",
      "--ds-color-text-primary": "#3D0807",
      "--ds-color-text-secondary": "#6B0E0C",
      "--ds-color-text-muted": "#991411",
      "--ds-color-text-on-action-primary": "#FFFFFF",
      "--ds-color-border-default": "#991411",
      "--ds-color-border-focus": "#EC5A57",
      "--ds-color-action-primary-default": "#E72D29",
      "--ds-color-action-primary-hover": "#C71A16",
      "--ds-color-action-primary-active": "#991411",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#EC5A57"
    },
    "bauhaus-classic": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F8EEEE",
      "--ds-color-bg-surface-brand": "#FEF7F6",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#FFFFFF",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#E63329",
      "--ds-color-action-primary-default": "#E63329",
      "--ds-color-action-primary-hover": "#C52017",
      "--ds-color-action-primary-active": "#971912",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#E63329"
    },
    "art-deco-gold": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F6F5F1",
      "--ds-color-bg-surface-brand": "#FFFFFF",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#000000",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#C5A55A",
      "--ds-color-action-primary-default": "#C5A55A",
      "--ds-color-action-primary-hover": "#AF8D3D",
      "--ds-color-action-primary-active": "#896E30",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#C5A55A"
    },
    "swiss-mono": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F8EDEE",
      "--ds-color-bg-surface-brand": "#FDEEEE",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#FFFFFF",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#E52320",
      "--ds-color-action-primary-default": "#E52320",
      "--ds-color-action-primary-hover": "#BC1816",
      "--ds-color-action-primary-active": "#8E1311",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#E52320"
    },
    "vaporwave-neon": {
      "--ds-color-bg-base": "#111827",
      "--ds-color-bg-subtle": "#1F2937",
      "--ds-color-bg-surface": "#2E263E",
      "--ds-color-bg-surface-brand": "#A4006B",
      "--ds-color-text-primary": "#F9FAFB",
      "--ds-color-text-secondary": "#E5E7EB",
      "--ds-color-text-muted": "#D1D5DB",
      "--ds-color-text-on-action-primary": "#111827",
      "--ds-color-border-default": "#4B5563",
      "--ds-color-border-focus": "#FFA4E0",
      "--ds-color-action-primary-default": "#FFA4E0",
      "--ds-color-action-primary-hover": "#FF71CE",
      "--ds-color-action-primary-active": "#FF3EBC",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#FFA4E0"
    },
    "memphis-pop": {
      "--ds-color-bg-base": "#FFFFFF",
      "--ds-color-bg-subtle": "#F9FAFB",
      "--ds-color-bg-surface": "#F9F2F2",
      "--ds-color-bg-surface-brand": "#FFFFFF",
      "--ds-color-text-primary": "#111827",
      "--ds-color-text-secondary": "#374151",
      "--ds-color-text-muted": "#374151",
      "--ds-color-text-on-action-primary": "#000000",
      "--ds-color-border-default": "#D1D5DB",
      "--ds-color-border-focus": "#FF6F61",
      "--ds-color-action-primary-default": "#FF6F61",
      "--ds-color-action-primary-hover": "#FF412E",
      "--ds-color-action-primary-active": "#FA1600",
      "--ds-color-feedback-error-bg": "#FEF2F2",
      "--ds-color-feedback-error-text": "#B91C1C",
      "--ds-color-feedback-error-border": "#EF4444",
      "--ds-focus-ring-color": "#FF6F61"
    }
  },
  "stylesByPalette": {
    "default::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "default::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "default::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "default::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "spring-cream-soda-01::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "spring-cream-soda-01::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "spring-cream-soda-01::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "spring-cream-soda-01::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "oriental-chinese-restaurant-01::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "oriental-chinese-restaurant-01::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #FFE010, -3px -3px 6px #FFF4A9",
      "--ds-shadow-md": "6px 6px 12px #FFE010, -6px -6px 12px #FFF4A9",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "oriental-chinese-restaurant-01::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #DCBF00",
      "--ds-shadow-md": "6px 6px 0 #DCBF00",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "oriental-chinese-restaurant-01::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "bauhaus-classic::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "bauhaus-classic::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "bauhaus-classic::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "bauhaus-classic::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "art-deco-gold::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "art-deco-gold::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "art-deco-gold::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "art-deco-gold::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "swiss-mono::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "swiss-mono::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "swiss-mono::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "swiss-mono::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "vaporwave-neon::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "vaporwave-neon::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #000000, -3px -3px 6px #28395C",
      "--ds-shadow-md": "6px 6px 12px #000000, -6px -6px 12px #28395C",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "vaporwave-neon::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #000000",
      "--ds-shadow-md": "6px 6px 0 #000000",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "vaporwave-neon::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    },
    "memphis-pop::minimal": {
      "--ds-radius-sm": "4px",
      "--ds-radius-md": "8px",
      "--ds-radius-lg": "12px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.05)",
      "--ds-shadow-md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
      "--ds-duration-fast": "100ms",
      "--ds-duration-normal": "200ms",
      "--ds-ease-ease-out": "cubic-bezier(0, 0, 0.2, 1)"
    },
    "memphis-pop::neumorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "12px",
      "--ds-radius-lg": "16px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "0px",
      "--ds-border-style": "none",
      "--ds-shadow-sm": "3px 3px 6px #D9D9D9, -3px -3px 6px #FFFFFF",
      "--ds-shadow-md": "6px 6px 12px #D9D9D9, -6px -6px 12px #FFFFFF",
      "--ds-duration-fast": "200ms",
      "--ds-duration-normal": "350ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "memphis-pop::brutalism": {
      "--ds-radius-sm": "0px",
      "--ds-radius-md": "0px",
      "--ds-radius-lg": "0px",
      "--ds-radius-full": "0px",
      "--ds-border-width": "3px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "4px 4px 0 #BFBFBF",
      "--ds-shadow-md": "6px 6px 0 #BFBFBF",
      "--ds-duration-fast": "0ms",
      "--ds-duration-normal": "50ms",
      "--ds-ease-ease-out": "linear"
    },
    "memphis-pop::glassmorphism": {
      "--ds-radius-sm": "8px",
      "--ds-radius-md": "16px",
      "--ds-radius-lg": "20px",
      "--ds-radius-full": "9999px",
      "--ds-border-width": "1px",
      "--ds-border-style": "solid",
      "--ds-shadow-sm": "0 2px 8px rgba(0, 0, 0, 0.12)",
      "--ds-shadow-md": "0 8px 20px rgba(0, 0, 0, 0.15)",
      "--ds-duration-fast": "150ms",
      "--ds-duration-normal": "250ms",
      "--ds-ease-ease-out": "cubic-bezier(0.4, 0.14, 0.3, 1)"
    }
  },
  "shared": {
    "--ds-focus-ring-width": "2px",
    "--ds-focus-ring-offset": "2px",
    "--ds-spacing-1": "4px",
    "--ds-spacing-2": "8px",
    "--ds-spacing-3": "12px",
    "--ds-spacing-4": "16px",
    "--ds-spacing-6": "24px",
    "--ds-spacing-8": "32px",
    "--ds-spacing-12": "48px",
    "--ds-size-sm": "32px",
    "--ds-size-md": "40px",
    "--ds-size-lg": "48px",
    "--ds-font-sans": "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif",
    "--ds-font-mono": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    "--ds-text-heading-1-size": "24px",
    "--ds-text-heading-1-leading": "1.375",
    "--ds-text-heading-1-weight": "600",
    "--ds-text-heading-2-size": "20px",
    "--ds-text-heading-2-leading": "1.375",
    "--ds-text-heading-2-weight": "600",
    "--ds-text-heading-3-size": "18px",
    "--ds-text-heading-3-leading": "1.375",
    "--ds-text-heading-3-weight": "500",
    "--ds-text-body-lg-size": "18px",
    "--ds-text-body-lg-leading": "1.625",
    "--ds-text-body-lg-weight": "400",
    "--ds-text-body-md-size": "16px",
    "--ds-text-body-md-leading": "1.5",
    "--ds-text-body-md-weight": "400",
    "--ds-text-body-sm-size": "14px",
    "--ds-text-body-sm-leading": "1.5",
    "--ds-text-body-sm-weight": "400",
    "--ds-text-caption-size": "12px",
    "--ds-text-caption-leading": "1.5",
    "--ds-text-caption-weight": "400",
    "--ds-text-label-size": "14px",
    "--ds-text-label-leading": "1",
    "--ds-text-label-weight": "500",
    "--ds-text-code-size": "14px",
    "--ds-text-code-leading": "1.5",
    "--ds-text-code-weight": "400",
    "--ds-text-code-font": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    "--ds-breakpoint-md": "768px",
    "--ds-breakpoint-lg": "1024px"
  }
} as const;
