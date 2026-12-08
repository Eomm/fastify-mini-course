'use strict'

// Submit the Kit forms via fetch and redirect to the thank-you page.
// Without JavaScript the forms still work: they post directly to Kit.
for (const form of document.querySelectorAll('form.kit-form')) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault()

    const button = form.querySelector('button[type="submit"]')
    const errorBox = form.querySelector('.form-error')
    const data = new FormData(form)

    // honeypot: bots fill every field, humans never see this one
    if (data.get('website')) {
      window.location.assign('thanks.html')
      return
    }
    data.delete('website')

    button.disabled = true
    errorBox.hidden = true

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
      const body = await res.json().catch(() => ({}))

      if (!res.ok || body.status === 'failed') {
        const msg = Array.isArray(body.errors?.messages) ? body.errors.messages.join(' ') : ''
        throw new Error(msg || 'Something went wrong, please try again.')
      }

      window.location.assign('thanks.html')
    } catch (err) {
      errorBox.textContent = err.message
      errorBox.hidden = false
      button.disabled = false
    }
  })
}

// Minimal testimonials slideshow
const slides = document.querySelectorAll('.slideshow img')
if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let current = 0
  setInterval(() => {
    slides[current].classList.remove('active')
    current = (current + 1) % slides.length
    slides[current].classList.add('active')
  }, 5000)
}
