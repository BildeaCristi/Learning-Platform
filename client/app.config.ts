export default defineAppConfig({
    ui: {
        primary: 'lime',
        gray: 'neutral',
        neutral: 'slate',
        radius: {DEFAULT: '0.75rem'},
        container: {DEFAULT: '5xl'},

        button: {
            slots: {
                base: 'font-normal rounded-lg px-5 py-2 transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-300 dark:focus:ring-primary-600',
                primary: 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 dark:bg-primary-600 dark:hover:bg-primary-500 dark:active:bg-primary-400',
                secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-300 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700 dark:active:bg-gray-600',
                outline: 'border border-primary-500 text-primary-500 hover:bg-primary-50 focus:ring-primary-300 dark:border-primary-400 dark:text-primary-400 dark:hover:bg-gray-800'
            }
        },

        input: {
            slots: {
                base: 'w-full px-4 py-2 border border-gray-300 rounded-lg bg-white placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent dark:bg-gray-900 dark:border-gray-700 dark:placeholder-gray-500 dark:text-gray-100 dark:focus:ring-primary-600'
            }
        },

        select: {
            slots: {
                base: 'w-full px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent dark:bg-gray-900 dark:border-gray-700 dark:text-gray-100 dark:focus:ring-primary-600'
            }
        },

        card: {
            slots: {
                root: 'bg-white border border-gray-200 rounded-lg shadow-sm p-6 dark:bg-gray-900 dark:border-gray-700',
                header: 'mb-4 text-xl font-semibold text-gray-800 dark:text-gray-100',
                body: 'text-gray-700 dark:text-gray-200',
                footer: 'mt-4 text-right'
            }
        },

        badge: {
            slots: {
                root: 'inline-block px-2 py-1 text-xs font-medium rounded-full bg-primary-100 text-primary-800 dark:bg-primary-800 dark:text-primary-100'
            }
        },

        alert: {
            slots: {
                root: 'flex items-start p-4 mb-4 border-l-4 border-primary-500 bg-primary-50 text-primary-700 rounded-lg dark:bg-gray-800 dark:border-primary-400 dark:text-gray-200',
                title: 'font-semibold mb-1 text-primary-800 dark:text-primary-200',
                description: 'text-sm'
            }
        },

        nav: {
            slots: {
                root: 'flex space-x-6',
                link: 'px-3 py-2 rounded-lg text-gray-600 hover:text-primary-500 dark:text-gray-300 dark:hover:text-primary-400',
                activeLink: 'text-primary-600 dark:text-primary-400 font-semibold'
            }
        },

        switch: {
            slots: {
                root: 'inline-flex items-center cursor-pointer',
                track: 'w-10 h-4 bg-gray-300 rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-primary-300 dark:bg-gray-600 dark:focus:ring-primary-600',
                thumb: 'absolute left-0 top-0.5 w-5 h-5 bg-white rounded-full shadow transform transition-transform dark:bg-gray-200'
            }
        },

        modal: {
            slots: {
                overlay: 'fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4',
                panel: 'bg-white rounded-lg shadow-lg w-full max-w-md p-6 dark:bg-gray-800'
            }
        },

        footer: {
            slots: {
                root: 'bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300',
                container: 'max-w-5xl mx-auto py-8 px-4 space-y-4 md:flex md:justify-between md:space-y-0',
                heading: 'font-semibold',
                link: 'hover:underline',
                text: 'text-sm'
            }
        },

        toggle: {
            base: 'relative inline-flex h-6 w-11 items-center rounded-full',
            active: 'bg-primary-500 dark:bg-primary-400',
            inactive: 'bg-gray-200 dark:bg-gray-700',
            ring: 'focus-visible:ring focus-visible:ring-primary-500/50 dark:focus-visible:ring-primary-400/50',
            thumb: {
                base: 'absolute transition-all',
                active: 'translate-x-[22px]',
                inactive: 'translate-x-1',
                inner: 'h-4 w-4 rounded-full bg-white'
            }
        }
    }
})
