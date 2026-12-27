// Only present in the web build. A waiting release activates once all old tabs close.
if (window.isSecureContext && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      const announce = () => {
        if (!navigator.serviceWorker.controller || document.querySelector('#update-note')) return
        const note = document.createElement('p')
        note.id = 'update-note'
        note.setAttribute('role','status')
        note.textContent = 'Actualización preparada. Cierra todas las pestañas de DeSTELLO y vuelve a abrir la aplicación.'
        document.querySelector('main').before(note)
      }
      const watch = () => registration.installing?.addEventListener('statechange', event => {
        if (event.target.state === 'installed') announce()
      })
      if (registration.waiting) announce()
      registration.addEventListener('updatefound', watch)
      watch()
    } catch {
      console.warn('DeSTELLO no pudo preparar el acceso sin conexión.')
    }
  })
}
