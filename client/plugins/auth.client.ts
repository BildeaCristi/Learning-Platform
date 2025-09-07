export default defineNuxtPlugin(() => {
  if (process.client) {
    const { initialize } = useAuth()
    initialize()
  }
}) 
