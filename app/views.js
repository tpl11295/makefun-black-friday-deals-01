// HTML for the board's pages, built from the deal data. Every value that
// came from a source is escaped before it reaches the page.

import { checkedAt, dealScore, escape, percentOff, saved, usd, verdictOf } from './format.js';

function verdictPill(d) {
  const v = verdictOf(d);
  return `<span class="v ${v.cls}">${v.label}</span>`;
}

function card(d) {
  return `<li class="deal">
  <div class="top"><span class="store">${escape(d.store)}</span>${verdictPill(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}</p>
  <div class="price-row"><span class="now">${usd(d.price)}</span><s>${usd(d.was)}</s><span class="off">${percentOff(d)}% off</span></div>
  <p class="saved">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="meta">Checked ${checkedAt(d.checked)}<br>Read in: ${escape(d.source)}</p>
  <a class="go" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &rarr;</a>
</li>`;
}

export function hero(deals) {
  const top = [...deals].sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 3);
  const items = top
    .map(
      (d, i) => `<li><span class="rank">#${i + 1} best deal</span><b><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></b>
      <div class="hero-price">${usd(d.price)} <s>${usd(d.was)}</s></div>
      <div>${escape(d.store)} &middot; ${percentOff(d)}% off &middot; ${verdictOf(d).label}</div></li>`,
    )
    .join('');
  return `<section class="hero" aria-label="Best of the board">
  <h2>Best of the board</h2>
  <p>Ranked by verdict first, then by how deep the cut is.</p>
  <ol>${items}</ol>
</section>`;
}

export function compareBlock(comparisons) {
  if (!comparisons.length) return '';
  const blocks = comparisons
    .map((c) => {
      const sorted = [...c.entries].sort((a, b) => a.price - b.price);
      const cheapest = sorted[0].price;
      const dearest = sorted[sorted.length - 1].price;
      const rows = sorted
        .map(
          (e, i) => `<tr>
      <td>${escape(e.store)}${i === 0 ? ' <span class="best">cheapest</span>' : ''}</td>
      <td>${usd(e.price)}</td>
      <td>${i === 0 ? `<a href="${escape(e.url)}" rel="noopener">View at ${escape(e.store)} &rarr;</a>` : `<a href="${escape(e.url)}" rel="noopener">${escape(e.store)}</a>`}</td>
    </tr>`,
        )
        .join('');
      return `<h2>Same product, two stores: ${escape(c.product)}</h2>
  <p>Checked today at both stores. Buying at the cheapest saves ${usd(dearest - cheapest)} on the same product.</p>
  <table><thead><tr><th>Store</th><th>Price</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table>`;
    })
    .join('');
  return `<section class="compare" aria-label="Same product, two stores">${blocks}</section>`;
}

export function listPage(deals, shown, comparisons) {
  const cards = shown.map(card).join('');
  const total = deals.length;
  const part = shown.length === total
    ? `<b>${total} deals</b>, all checked today`
    : `<b>${shown.length} of ${total} deals</b> match your filters`;
  return `${hero(deals)}
<p class="count">${part}</p>
${shown.length ? `<ul class="deals">${cards}</ul>` : '<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>'}
${compareBlock(comparisons)}`;
}

export function dealPage(d, comparisons) {
  const v = verdictOf(d);
  const same = (comparisons || []).find((c) => c.product === d.title);
  const compareNote = same
    ? `<p>Also checked at ${same.entries.filter((e) => e.store !== d.store).map((e) => `${escape(e.store)} (${usd(e.price)})`).join(' and ')} — see the comparison on the <a href="#/">board</a>.</p>`
    : '';
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="top"><span class="store">${escape(d.store)}</span>${verdictPill(d)}</div>
  <h2>${escape(d.title)}</h2>
  <p class="cat">${escape(d.category)}</p>
  <p class="big-price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="saved">You save ${usd(saved(d))} off the usual price.</p>
  <div class="verdict-box"><strong>Verdict: ${v.label}.</strong> ${v.why} ${escape(d.note)}</div>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off (${usd(saved(d))} saved)</dd>
    ${d.cond ? `<dt>Condition</dt><dd>${escape(d.cond)}</dd>` : ''}
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${compareNote}
  <p><a class="go" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p class="empty">There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
