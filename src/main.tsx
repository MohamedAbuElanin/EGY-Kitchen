import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowDown, faArrowRight, faArrowUp, faBagShopping, faBars, faCheck, faChevronDown, faClock, faLocationDot, faMagnifyingGlass, faMinus, faPlus, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons'
import { faComment } from '@fortawesome/free-regular-svg-icons'
import { faFacebook, faInstagram } from '@fortawesome/free-brands-svg-icons'
import { allProducts, categories, config, image, money, offers, products, type Category, type Product } from './data'
import './style.css'

const nav = [['Home','home'],['Our Menu','menu'],['Our Story','story'],['Catering','catering'],['Contact','contact']]
const signatures = ['koshari','molokhia','hawawshi','mahshi'].map(id => products.find(p => p.id === id)!)
const representativePhotos: Record<string, string> = {
  sausage: 'Representative photograph of grilled sausages.',
  'cheese-hawawshi': 'Representative photograph of arayes, a stuffed flatbread.',
  casserole: 'Representative photograph of a beef stew.',
}
const gallery = [
  ['gallery-koshari','Koshari with crispy onions'],['gallery-molokhia','Molokhia at the table'],
  ['gallery-kofta','Charcoal grilled kofta'],['gallery-hawawshi','Freshly baked hawawshi'],
  ['gallery-mahshi','A plate of mahashi'],['gallery-fattah','Egyptian fattah'],
  ['gallery-om-ali','Warm Om Ali'],['gallery-table','An Egyptian food table'],
]
type Line = { key: string; id: string; quantity: number; addons: string[]; notes: string }
const unitPrice = (line: Line) => {
  const p = allProducts.find(x => x.id === line.id)!
  return p.price + p.addons.filter(a => line.addons.includes(a.name)).reduce((s,a) => s + a.price,0)
}
function Brand({ light = false }: { light?: boolean }) {
  return <a className={'brand' + (light ? ' brand-light' : '')} href="#home" aria-label="EGY Kitchen home">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M7 23h34c-1 11-7 17-17 17S8 34 7 23Z M12 18c4-5 8-8 12-8s8 3 12 8 M21 7h6 M18 28h13 M18 33h9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
    <span className="brand-name">EGY <span>Kitchen</span></span>
  </a>
}
function Overlay({ title, onClose, children, drawer = false }: { title: string; onClose: () => void; children: React.ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { d.close(); document.body.style.overflow = previous }
  }, [])
  return <dialog ref={ref} className={'overlay ' + (drawer ? 'drawer' : 'modal')} onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose() }} aria-label={title}>
    <div className="overlay-inner"><div className="overlay-head"><span className="eyebrow">{title}</span>
      <button className="icon-button" onClick={onClose} aria-label="Close"><FontAwesomeIcon icon={faXmark}/></button></div>{children}</div>
  </dialog>
}
function Quantity({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return <div className="quantity"><button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value-1)}><FontAwesomeIcon icon={faMinus}/></button>
    <span aria-live="polite">{value}</span><button type="button" aria-label="Increase quantity" disabled={value >= 99} onClick={() => onChange(value+1)}><FontAwesomeIcon icon={faPlus}/></button></div>
}
function whatsappLink(message: string) {
  return 'https://wa.me/' + config.whatsapp.replace(/\D/g,'') + '?text=' + encodeURIComponent(message)
}
function App() {
  const [lines,setLines] = useState<Line[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('egy-cart-v1') || '[]')
      return Array.isArray(saved) ? saved.filter((l): l is Line => l && typeof l.key === 'string' && allProducts.some(p => p.id === l.id) && Number.isInteger(l.quantity) && l.quantity > 0 && l.quantity <= 99 && Array.isArray(l.addons) && typeof l.notes === 'string') : []
    } catch { return [] }
  })
  const [panel,setPanel] = useState<'cart'|'search'|'nav'|null>(null)
  const [selected,setSelected] = useState<Product|null>(null)
  const [editing,setEditing] = useState<string|null>(null)
  const [qty,setQty] = useState(1)
  const [addons,setAddons] = useState<string[]>([])
  const [notes,setNotes] = useState('')
  const [category,setCategory] = useState<Category>(categories[0])
  const [query,setQuery] = useState('')
  const [search,setSearch] = useState('')
  const [checkout,setCheckout] = useState(false)
  const [notice,setNotice] = useState('')
  const [scrolled,setScrolled] = useState(false)
  useEffect(() => { try { localStorage.setItem('egy-cart-v1',JSON.stringify(lines)) } catch { /* storage may be unavailable */ } },[lines])
  useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener('scroll',f,{passive:true}); return () => window.removeEventListener('scroll',f) },[])
  useEffect(() => { if (!notice) return; const t = window.setTimeout(() => setNotice(''),3000); return () => clearTimeout(t) },[notice])
  const count = lines.reduce((s,l) => s+l.quantity,0)
  const subtotal = lines.reduce((s,l) => s+unitPrice(l)*l.quantity,0)
  const delivery = !subtotal || subtotal > config.freeDeliveryAbove ? 0 : config.deliveryFee
  const openProduct = (p: Product, line?: Line) => {
    setPanel(null); setSelected(p); setEditing(line?.key || null); setQty(line?.quantity || 1)
    setAddons(line?.addons || []); setNotes(line?.notes || '')
  }
  const closeProduct = () => { setSelected(null); setEditing(null) }
  const saveProduct = () => {
    if (!selected) return
    const key = editing || crypto.randomUUID()
    const line = {key,id:selected.id,quantity:qty,addons,notes}
    setLines(old => editing ? old.map(l => l.key === key ? line : l) : [...old,line])
    setNotice(editing ? 'Order item updated' : 'Added to your order')
    closeProduct()
    if (editing) setPanel('cart')
  }
  const changeLine = (key: string, quantity: number) => setLines(old => old.map(l => l.key === key ? {...l,quantity} : l))
  const openCart = () => { setCheckout(false); setPanel('cart') }
  const goMenu = () => { setPanel(null); document.getElementById('menu')?.scrollIntoView({behavior:'smooth'}) }
  const normalizedQuery = query.toLowerCase().trim()
  const results = products.filter(p => (normalizedQuery || p.category === category) && (p.name+' '+p.description+' '+p.category).toLowerCase().includes(normalizedQuery))
  const searchResults = products.filter(p => (p.name+' '+p.category).toLowerCase().includes(search.toLowerCase().trim()))
  const submitOrder = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const entries = lines.map(l => {
      const p = allProducts.find(x => x.id === l.id)!
      const extras = p.addons.filter(a => l.addons.includes(a.name)).map(a => `${a.name} (+${money(a.price)})`)
      return `${l.quantity} × ${p.name} — ${money(unitPrice(l))} each, ${money(unitPrice(l)*l.quantity)} total${extras.length ? '\n  Add-ons: '+extras.join(', ') : ''}${l.notes ? '\n  Notes: '+l.notes : ''}`
    })
    const message = ['EGY Kitchen order inquiry',`Name: ${f.get('name')}`,`Phone: ${f.get('phone')}`,`Address: ${f.get('address')}, ${f.get('area')}, ${f.get('building')}`, '',...entries,'',`Subtotal: ${money(subtotal)}`,`Delivery: ${money(delivery)}`,`Total: ${money(subtotal+delivery)}`,`Notes: ${f.get('notes') || 'None'}`].join('\n')
    window.open(whatsappLink(message),'_blank','noopener,noreferrer')
    setNotice('WhatsApp draft opened. Review it before sending.')
  }
  const cateringSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const message = ['EGY Kitchen catering inquiry',`Name: ${f.get('name')}`,`Phone: ${f.get('phone')}`,`Event: ${f.get('event')}`,`Guests: ${f.get('guests')}`,`Date: ${f.get('date')}`,`Requirements: ${f.get('requirements') || 'None'}`].join('\n')
    window.open(whatsappLink(message),'_blank','noopener,noreferrer')
    setNotice('WhatsApp inquiry draft opened.')
  }
  const productCard = (p: Product, extra = '', photoId = p.id) => <article className={'food-card '+extra} key={p.id}>
    <button className="food-image" onClick={() => openProduct(p)} aria-label={`View ${p.name}`}>
      <img src={image(photoId)} alt={representativePhotos[p.id] || p.name} loading="lazy" width="700" height="500"/>
    </button>
    <div className="food-info"><div><h3><button className="text-button" onClick={() => openProduct(p)}>{extra.includes('signature') && p.id === 'molokhia' ? 'Traditional Molokhia' : p.name}</button></h3>
      <p>{p.description}</p></div><div className="food-bottom"><strong>{money(p.price)}</strong>
      <button className="add-button" onClick={() => openProduct(p)} aria-label={`Customize and add ${p.name}`}><FontAwesomeIcon icon={faPlus}/><span>{extra.includes('signature') ? 'Add to Order' : 'Add'}</span></button></div></div>
  </article>
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className={'site-header '+(scrolled ? 'scrolled' : '')}>
      <div className="header-inner"><Brand/>
        <nav className="desktop-nav" aria-label="Main navigation">{nav.map(([label,id]) => <a key={id} href={'#'+id}>{label}</a>)}</nav>
        <div className="header-actions">
          <button className="icon-button search-trigger" onClick={() => {setSearch('');setPanel('search')}} aria-label="Search menu"><FontAwesomeIcon icon={faMagnifyingGlass}/></button>
          <button className="bag-button" onClick={openCart} aria-label={`Shopping bag, ${count} items`}><FontAwesomeIcon icon={faBagShopping}/><span>{count}</span></button>
          <a className="button primary header-order" href="#menu">Order Now <FontAwesomeIcon icon={faArrowRight}/></a>
          <button className="icon-button mobile-menu" onClick={() => setPanel('nav')} aria-label="Open navigation"><FontAwesomeIcon icon={faBars}/></button>
        </div>
      </div>
    </header>
    <main id="main">
      <section id="home" className="hero" aria-labelledby="hero-title">
        <div className="hero-visual">
          <img className="hero-photo" src={image('hero')} alt="A table spread of grilled meats, stuffed vine leaves and fresh vegetables" loading="eager" width="2200" height="1467"/>
          <div className="hero-caption"><span>THE EGY KITCHEN TABLE</span><span>01 / 01</span></div>
          <div className="hero-stamp" aria-hidden="true"><span>EGY KITCHEN</span><b>EGY</b><span>THE SHARED TABLE</span></div>
        </div>
        <div className="hero-content wrap">
          <div><div className="hero-label"><span/> AUTHENTIC EGYPTIAN CUISINE</div>
            <h1 id="hero-title">Egyptian Flavors.<br/><em>Made to Feel Like Home.</em></h1></div>
          <div className="hero-intro"><p>From the first spoon of molokhia to the last bite of warm baladi bread, discover the dishes that bring us together.</p>
            <div className="hero-actions"><a href="#menu" className="button primary">Explore Our Menu <FontAwesomeIcon icon={faArrowRight}/></a>
              <a href="#signatures" className="button hero-secondary">Order Your Favorites</a></div></div>
        </div>
      </section>
      <div className="edition-strip"><div className="wrap strip-inner"><span>CAIRO & GREATER CAIRO</span><span className="strip-center">Egyptian food, made for sharing</span><a href="#signatures" aria-label="Discover signature dishes">DISCOVER THE DISHES <FontAwesomeIcon icon={faArrowDown}/></a></div></div>
      <section id="signatures" className="section wrap">
        <div className="section-heading"><div><div className="eyebrow"><span className="rule"/> THE SIGNATURES</div><h2>A Taste of Egypt</h2></div>
          <p>Traditional recipes, familiar flavors, and dishes worth coming back for.</p></div>
        <div className="signature-grid">{signatures.map((p,i) => productCard(p,'signature sig-'+i,'signature-'+p.id))}</div>
      </section>
      <section id="menu" className="section menu-section"><div className="wrap">
        <div className="section-heading"><div><div className="eyebrow"><span className="rule"/> THE MENU</div><h2>Explore the Kitchen</h2></div>
          <label className="search-field"><FontAwesomeIcon icon={faMagnifyingGlass}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search all dishes" aria-label="Search all dishes"/></label></div>
        <div className="category-tabs" aria-label="Menu categories">{categories.map(c => <button key={c} aria-pressed={!normalizedQuery && category === c} onClick={() => {setCategory(c);setQuery('')}}>{c}</button>)}</div>
        {normalizedQuery && <p className="muted" role="status">{results.length} dishes found across the menu</p>}
        <div className="menu-grid">{results.map(p => <div key={p.id}>{productCard(p,'menu-card')}<span className="availability"><FontAwesomeIcon icon={faCheck}/> {p.available ? 'Available' : 'Unavailable'}</span></div>)}</div>
        {!results.length && <p role="status">No dishes match your search.</p>}
      </div></section>
      <section className="section wrap" id="offers"><div className="section-heading"><div><div className="eyebrow"><span className="rule"/> THE SHARING TABLE</div><h2>Good Food Is Better Shared.</h2></div></div>
        <div className="offer-grid">{offers.map(o => <article className="offer" key={o.id}><img src={image(o.id)} alt={o.name} loading="lazy" width="700" height="450"/>
          <div className="offer-body"><h3>{o.name}</h3><p>{o.description}</p><button className="link-action" onClick={() => openProduct(allProducts.find(p => p.id === o.id)!)}>{money(o.price)} <FontAwesomeIcon icon={faArrowRight}/></button></div></article>)}</div>
      </section>
      <section id="story" className="story-section"><div className="wrap story-grid"><div className="story-image"><img src={image('story')} alt="A masked chef wearing gloves prepares food in a stainless-steel kitchen" loading="lazy" width="800" height="900"/></div>
        <div className="story-copy"><div className="eyebrow"><span className="rule"/> OUR STORY</div><h2>Rooted in Egypt.<br/>Served with Love.</h2>
          <p>Egyptian food is more than a meal. It is the smell of garlic in a warm kitchen, the sound of family gathering around the table, and recipes passed down through generations.</p>
          <p>At EGY Kitchen, we celebrate the flavors that make Egyptian cuisine special, preparing familiar favorites with care and bringing them straight to your door.</p></div></div></section>
      <section id="catering" className="section wrap"><div className="section-heading"><div><div className="eyebrow"><span className="rule"/> CATERING</div><h2>Make Every Gathering<br/>Taste Like Egypt.</h2></div>
        <p>Family gatherings, office lunches, birthdays, Ramadan iftar, Eid, engagements, corporate events and Egyptian buffets.</p></div>
        <div className="package-grid">{[
          ['Small Gathering','2,500','10–15 guests','Selected Egyptian dishes, rice, sides, salads and bread.'],
          ['Family Celebration','4,500','20–25 guests','Mixed grills, Egyptian classics, mahashi, salads and sides.'],
          ['Large Gathering','8,500','40–50 guests','Egyptian buffet, main dishes, rice, mahashi, salads and desserts.'],
        ].map(([n,price,guests,desc]) => <article className="package" key={n}><span className="eyebrow">{guests}</span><h3>{n}</h3><p>{desc}</p><strong>Starting at {price} EGP</strong></article>)}</div>
        <form className="inquiry-form" onSubmit={cateringSubmit}><h3>Send a catering inquiry</h3><p>Sample packages for this portfolio concept. An inquiry does not confirm a booking.</p>
          <div className="form-grid"><label>Full name<input name="name" required autoComplete="name"/></label><label>Phone number<input name="phone" type="tel" required autoComplete="tel"/></label>
            <label>Event type<select name="event" required defaultValue=""><option value="" disabled>Select event type</option>{['Family Gathering','Office Lunch','Birthday','Ramadan Iftar','Eid Gathering','Engagement','Corporate Event','Egyptian Buffet'].map(v => <option key={v}>{v}</option>)}</select></label>
            <label>Number of guests<input name="guests" type="number" min="1" required/></label><label>Event date<input name="date" type="date" min={new Date().toLocaleDateString('en-CA')} required/></label>
            <label>Additional requirements<textarea name="requirements" rows={2}/></label></div>
          <button className="button primary" type="submit">Prepare WhatsApp inquiry <FontAwesomeIcon icon={faArrowRight}/></button></form>
      </section>
      <section className="section gallery-section"><div className="wrap"><div className="section-heading"><div><div className="eyebrow"><span className="rule"/> FOOD JOURNAL</div><h2>From the Egyptian Table</h2></div></div>
        <div className="gallery-grid">{gallery.map(([id,caption],i) => <figure key={id} className={'gallery-item gallery-'+i}><img src={image(id)} alt={caption} loading="lazy" width="600" height="500"/><figcaption>{caption}</figcaption></figure>)}</div></div></section>
      <section className="section wrap feedback"><div className="eyebrow"><span className="rule"/> SAMPLE CUSTOMER FEEDBACK</div><h2>At the Table</h2>
        <div className="feedback-grid">{['Exactly the Egyptian flavors I grew up with. The food presentation is beautiful.','Perfect family meal portions, and the mahashi tasted homemade.','The hawawshi and koshari are my favorites.'].map(q => <blockquote key={q}><FontAwesomeIcon icon={faComment}/><p>“{q}”</p></blockquote>)}</div></section>
      <section className="section faq-section"><div className="wrap faq-grid"><div><div className="eyebrow"><span className="rule"/> GOOD TO KNOW</div><h2>Questions</h2></div>
        <div>{[
          ['Do you deliver to my area?','The demo lists '+config.areas.join(', ')+'. Confirm coverage and timing in your WhatsApp conversation.'],
          ['Can I customize my meal?','Open a dish to see its available add-ons and include special instructions.'],
          ['Do you offer family-sized portions?','Explore the sharing bundles for sample family meals.'],
          ['Can I place a catering order?','Use the catering inquiry form to prepare a WhatsApp message. Booking requires confirmation.'],
          ['How can I pay?','Payment options are not configured in this demo. Ask when discussing your order.'],
          ['Can I order through WhatsApp?','Build your bag and prepare a WhatsApp message at checkout. Review it before sending.'],
          ['How early should I book an event?','Timing depends on the event. Send your date and guest count to discuss availability.'],
        ].map(([q,a]) => <details key={q}><summary>{q}<FontAwesomeIcon icon={faChevronDown}/></summary><p>{a}</p></details>)}</div></div></section>
      <section className="delivery-band"><div className="wrap delivery-inner"><div><FontAwesomeIcon icon={faLocationDot}/><span><b>Demo delivery areas</b><small>{config.areas.join(' · ')}</small></span></div>
        <div><FontAwesomeIcon icon={faClock}/><span><b>{config.deliveryTime}</b><small>Estimated standard delivery</small></span></div><div><b>{money(config.deliveryFee)} delivery</b><small>Free above {money(config.freeDeliveryAbove)} · Demo settings</small></div></div></section>
    </main>
    <footer id="contact"><div className="wrap"><div className="footer-grid"><div><Brand light/><p>Egyptian classics and generous tables, brought together at EGY Kitchen.</p>
      <div className="social-icons" aria-label="Social profiles">{([
        ['Instagram',config.social.instagram,faInstagram],['Facebook',config.social.facebook,faFacebook],
      ] as const).map(([name,url,icon]) => url
        ? <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}><FontAwesomeIcon icon={icon}/></a>
        : <span key={name} title={name+' profile not configured'} aria-label={name+' profile not configured'}><FontAwesomeIcon icon={icon}/></span>)}</div>
      <a className="credit-link" href="/photo-credits.html">Photography credits</a></div>
      <div><h3>Explore</h3>{nav.map(([n,id]) => <a key={id} href={'#'+id}>{n}</a>)}</div>
      <div><h3>Menu</h3>{categories.map(c => <button key={c} className="footer-link" onClick={() => {setCategory(c);goMenu()}}>{c}</button>)}</div>
      <div><h3>Get in touch</h3><p>Greater Cairo, Egypt</p><p>Contact number to be configured.</p><a href="#catering">Catering inquiries <FontAwesomeIcon icon={faArrowRight}/></a>
        <button className="back-top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>Back to top <FontAwesomeIcon icon={faArrowUp}/></button></div></div>
      <div className="copyright"><span>© 2026 Solution. All Rights Reserved.</span><span>Designed & Developed by <a href="https://vip-portfolio-ayvu32ubu-mohamedabuelanin-4273s-projects.vercel.app/en" target="_blank" rel="noreferrer">Mohamed Abu Al-Anin</a></span></div></div></footer>
    {panel === 'nav' && <Overlay title="Navigation" onClose={() => setPanel(null)} drawer><nav className="drawer-nav">{nav.map(([n,id]) => <a href={'#'+id} key={id} onClick={() => setPanel(null)}>{n}</a>)}
      <button onClick={() => {setSearch('');setPanel('search')}}>Search menu</button><button onClick={openCart}>Shopping bag ({count})</button></nav></Overlay>}
    {panel === 'search' && <Overlay title="Search the menu" onClose={() => setPanel(null)}><div className="overlay-body">
      <label className="search-field"><FontAwesomeIcon icon={faMagnifyingGlass}/><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a dish" aria-label="Find a dish"/></label>
      <div className="search-results">{searchResults.map(p => <button key={p.id} onClick={() => openProduct(p)}><img src={image(p.id)} alt="" loading="lazy"/><span>{p.name}<small>{p.category}</small></span><b>{money(p.price)}</b></button>)}
      {!searchResults.length && <p>No dishes found.</p>}</div></div></Overlay>}
    {selected && <Overlay title={editing ? 'Edit order item' : 'Customize your dish'} onClose={() => {closeProduct(); if (editing) setPanel('cart')}}>
      <img className="detail-image" src={image(selected.id)} alt={representativePhotos[selected.id] || selected.name} width="700" height="350"/>
      <div className="overlay-body"><div className="detail-title"><h2>{selected.name}</h2><strong>{money(selected.price)}</strong></div><p>{selected.description}</p>
        {representativePhotos[selected.id] && <p className="muted">{representativePhotos[selected.id]}</p>}
        {selected.addons.length > 0 && <fieldset><legend>Add-ons</legend>{selected.addons.map(a => <label className="addon" key={a.name}><input type="checkbox" checked={addons.includes(a.name)} onChange={e => setAddons(old => e.target.checked ? [...old,a.name] : old.filter(n => n !== a.name))}/><span>{a.name}</span><b>+{money(a.price)}</b></label>)}</fieldset>}
        <label className="field">Special instructions<textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" rows={2}/></label>
        <div className="detail-actions"><Quantity value={qty} onChange={setQty}/><button className="button primary" onClick={saveProduct}>{editing ? 'Update' : 'Add to Order'} · {money((selected.price+selected.addons.filter(a => addons.includes(a.name)).reduce((s,a) => s+a.price,0))*qty)}</button></div>
      </div></Overlay>}
    {panel === 'cart' && <Overlay title={checkout ? 'Delivery details' : 'Your shopping bag'} onClose={() => setPanel(null)} drawer><div className="overlay-body">
      {!lines.length ? <div className="empty-cart"><FontAwesomeIcon icon={faBagShopping}/><h2>Your bag is empty</h2><p>Explore the kitchen to add a favorite.</p><button className="button primary" onClick={goMenu}>Explore menu</button></div>
      : checkout ? <><button className="link-action" onClick={() => setCheckout(false)}>← Back to bag</button><h2>Checkout</h2>
        <form className="checkout-form" onSubmit={submitOrder}>
          <label>Customer name<input name="name" required autoComplete="name"/></label><label>Phone number<input name="phone" type="tel" required autoComplete="tel"/></label>
          <label>Delivery address<input name="address" required autoComplete="street-address"/></label>
          <label>Area<select name="area" defaultValue="" required><option value="" disabled>Select demo area</option>{config.areas.map(a => <option key={a}>{a}</option>)}</select></label>
          <label>Building / apartment details<input name="building" required/></label><label>Additional notes<textarea name="notes" rows={2}/></label>
          <div className="totals"><span>Subtotal <b>{money(subtotal)}</b></span><span>Delivery <b>{money(delivery)}</b></span><span>Total <b>{money(subtotal+delivery)}</b></span></div>
          <p className="muted">This opens a WhatsApp draft for review. {config.whatsapp ? '' : 'Demo number is not configured; choose a recipient in WhatsApp.'}</p>
          <button className="button primary" type="submit">Place Order via WhatsApp <FontAwesomeIcon icon={faArrowRight}/></button></form></>
      : <><h2>Your order</h2>{lines.map(l => { const p = allProducts.find(x => x.id === l.id)!; return <article className="cart-line" key={l.key}>
        <img src={image(p.id)} alt="" width="90" height="90"/><div><h3>{p.name}</h3><strong>{money(unitPrice(l)*l.quantity)}</strong>
          {l.addons.length > 0 && <p>{l.addons.join(', ')}</p>}{l.notes && <p>Note: {l.notes}</p>}
          <Quantity value={l.quantity} onChange={n => changeLine(l.key,n)}/><div className="line-actions"><button onClick={() => openProduct(p,l)}>Edit</button><button onClick={() => setLines(old => old.filter(x => x.key !== l.key))}><FontAwesomeIcon icon={faTrash}/> Remove</button></div></div></article> })}
        <div className="totals"><span>Subtotal <b>{money(subtotal)}</b></span><span>Delivery <b>{money(delivery)}</b></span><span>Total <b>{money(subtotal+delivery)}</b></span></div>
        <button className="button primary full" onClick={() => setCheckout(true)}>Continue to checkout <FontAwesomeIcon icon={faArrowRight}/></button></>}
    </div></Overlay>}
    <div className={'toast '+(notice ? 'visible' : '')} role="status">{notice}</div>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
