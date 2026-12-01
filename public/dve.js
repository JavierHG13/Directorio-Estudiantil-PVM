const storageKey = 'dve-demo-v2';
const form = document.querySelector('#offer-form');
const status = document.querySelector('#status');
const list = document.querySelector('#offers');
const filter = document.querySelector('#filter');
const search = document.querySelector('#search');
const category = document.querySelector('#category');
const discounts = document.querySelector('#discounts');
const count = document.querySelector('#count');
const details = document.querySelector('#details');
const submit = document.querySelector('#submit');
const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City' });
const samples = [
  { producto:'Chilaquiles verdes', categoria:'Comida', precio:45, anterior:55, edificio:'A', cierre:'13:30', descripcion:'Totopos con salsa verde, crema y queso. Porción individual.', foto:0 },
  { producto:'Latte frío', categoria:'Bebidas', precio:35, edificio:'C', cierre:'14:00', descripcion:'Café con leche y hielo. Vaso individual.', foto:1 },
  { producto:'Brownies de chocolate', categoria:'Postres', precio:25, edificio:'B', cierre:'13:00', descripcion:'Brownie casero con centro suave. Precio por pieza.', foto:2 },
  { producto:'Baguette de jamón', categoria:'Comida', precio:42, edificio:'D', cierre:'15:00', descripcion:'Baguette con jamón, queso y verduras frescas.', foto:3 },
  { producto:'Fresas con crema', categoria:'Postres', precio:40, anterior:48, edificio:'A', cierre:'14:00', descripcion:'Fresas frescas con crema. Vaso individual.', foto:4 },
  { producto:'Roles de canela', categoria:'Postres', precio:30, edificio:'C', cierre:'12:30', descripcion:'Rol de canela con glaseado. Precio por pieza.', foto:5 }
];
let offers = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) offers = saved.filter(item => item && item.modo === 'demostracion');
} catch {
  status.textContent = 'El almacenamiento del navegador no está disponible.';
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function normalize(value) {
  return value.toLocaleLowerCase('es-MX').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function showDetails(offer) {
  document.querySelector('#detail-title').textContent = offer.producto;
  document.querySelector('#detail-description').textContent = offer.descripcion ?? 'Publicación de prueba creada en este navegador.';
  document.querySelector('#detail-price').textContent = 'Precio: ' + money.format(offer.precio) + ' MXN';
  document.querySelector('#detail-location').textContent = 'Punto de entrega: edificio ' + offer.edificio + '. Cierre: ' + offer.cierre + '.';
  details.showModal();
}

function render() {
  const today = day.format(new Date());
  const query = normalize(search.value.trim());
  const matching = [...offers.filter(item => item.fecha === today), ...samples].filter(item =>
    (!filter.value || item.edificio === filter.value) &&
    (!category.value || (item.categoria ?? 'Sin categoría') === category.value) &&
    (!discounts.checked || item.anterior) &&
    normalize(item.producto + ' ' + (item.descripcion ?? '')).includes(query)
  );
  count.textContent = matching.length + (matching.length === 1 ? ' publicación' : ' publicaciones');
  list.replaceChildren();
  for (const offer of matching) {
    const row = element('li', '', 'card');
    if (offer.foto !== undefined) {
      const photo = element('div', '', 'card-photo photo-' + offer.foto);
      photo.setAttribute('aria-hidden', 'true');
      row.append(photo);
    }
    const body = element('div', '', 'card-body');
    const price = element('p', money.format(offer.precio) + ' MXN', 'price');
    if (offer.anterior) price.append(element('s', money.format(offer.anterior)), element('span', 'Promoción', 'badge'));
    const button = element('button', 'Ver detalles', 'secondary');
    button.type = 'button';
    button.setAttribute('aria-label', 'Ver detalles de ' + offer.producto);
    button.addEventListener('click', () => showDetails(offer));
    body.append(element('span', offer.categoria ?? 'Sin categoría', 'category'),
      element('h3', offer.producto), price,
      element('p', 'Edificio ' + offer.edificio + ' · Cierre ' + offer.cierre), button);
    row.append(body);
    list.append(row);
  }
  if (!matching.length) {
    list.append(element('li', 'No encontramos productos con esos filtros.', 'empty'));
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  status.textContent = '';
  for (const field of form.querySelectorAll('input, select')) {
    field.removeAttribute('aria-invalid');
    const message = document.querySelector('#error-' + field.id);
    if (message) message.textContent = '';
  }
  submit.disabled = true;
  try {
    const response = await fetch('/api/ofertas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();
    if (response.status === 422) {
      for (const [name, message] of Object.entries(result.errors)) {
        document.querySelector('#error-' + name).textContent = message;
        form.elements[name].setAttribute('aria-invalid', 'true');
      }
      status.textContent = 'Revisa los campos señalados.';
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    if (!response.ok) throw new Error();
    result.categoria = document.querySelector('#offer-category').value;
    const updated = [result, ...offers].slice(0, 100);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    offers = updated;
    form.reset();
    filter.value = '';
    search.value = '';
    category.value = '';
    discounts.checked = false;
    render();
    status.textContent = 'Oferta de demostración guardada.';
  } catch {
    status.textContent = 'No se pudo guardar la oferta. Comprueba la conexión y el almacenamiento del navegador.';
  } finally {
    submit.disabled = false;
  }
});
for (const input of [filter, category, discounts]) input.addEventListener('change', render);
search.addEventListener('input', render);
document.querySelector('#clear').addEventListener('click', () => {
  try {
    localStorage.removeItem(storageKey);
    offers = [];
    render();
    status.textContent = 'Se borraron las ofertas de este navegador.';
  } catch {
    status.textContent = 'No se pudieron borrar las ofertas.';
  }
});
render();
