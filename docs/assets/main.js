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

// Footer year
const year = document.getElementById('year')
if (year) year.textContent = String(new Date().getFullYear())

// Reveal sections on scroll
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll('.feature, .timeline li, .quote, .book, .author > *, .cta-grid > *')
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in')
        io.unobserve(entry.target)
      }
    }
  }, { rootMargin: '0px 0px -10% 0px' })

  targets.forEach((el, i) => {
    el.classList.add('reveal')
    el.style.transitionDelay = `${(i % 3) * 80}ms`
    io.observe(el)
  })
}
