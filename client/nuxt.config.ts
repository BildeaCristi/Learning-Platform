export default defineNuxtConfig({
        compatibilityDate: "2025-04-21",
        devtools: { enabled: true },
        modules: [
          '@nuxt/ui',
          '@nuxt/content',
          '@nuxt/fonts',
          '@nuxt/icon',
          '@nuxt/scripts',
          'nuxt-snackbar',
          '@hebilicious/vue-query-nuxt',
          '@nuxt/image-edge'
        ],
        vueQuery: {
          queryClientOptions: {
            defaultOptions: {
              queries: {
                retry: 2,
                refetchOnWindowFocus: false,
                staleTime: 1000 * 60 * 5 // 5 minutes
              }
            }
          }
        },
        image: {
          provider: 'ipx',
          quality: 80,
          format: ['webp', 'jpg', 'png'],
          screens: {
            xs: 320,
            sm: 640,
            md: 768,
            lg: 1024,
            xl: 1280,
            xxl: 1536
          },
          presets: {
            avatar: {
              modifiers: {
                format: 'webp',
                width: 200,
                height: 200,
                fit: 'cover',
                quality: 90
              }
            },
            thumbnail: {
              modifiers: {
                format: 'webp',
                width: 400,
                height: 300,
                fit: 'cover',
                quality: 80
              }
            }
          }
        },
        snackbar: {
          top: true,
          right: true,
          duration: 3000,
          closeOnClick: true,
          pauseOnHover: true
        },
        colorMode: {
            preference: 'system',
            fallback: 'light',
            classSuffix: '',
        },
        runtimeConfig: {
            public: {
                apiUrl: process.env.API_URL || 'http://localhost:8111/api'
            }
        }
    })
