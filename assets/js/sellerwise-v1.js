/* SellerWise Hub v1 - All 16 Interactive Calculators + Hub Search/Tabs + GA4 Events */
(function () {
  // Mobile nav toggle
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Hub search & category filter
  const searchInput = document.getElementById('hub-search');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.card[data-cat]');
  let activeCat = 'all';

  function filterCards() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    cards.forEach((c) => {
      const matchCat = activeCat === 'all' || c.dataset.cat === activeCat;
      const matchText = !q || c.textContent.toLowerCase().includes(q);
      c.style.display = matchCat && matchText ? '' : 'none';
    });
  }
  if (searchInput) searchInput.addEventListener('input', filterCards);
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat || 'all';
      filterCards();
    });
  });

  // Helpers
  const $ = (id) => document.getElementById(id);
  const num = (id, fb = 0) => {
    const el = $(id);
    if (!el) return fb;
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : fb;
  };
  const money = (v) => (v < 0 ? '-$' + Math.abs(v).toFixed(2) : '$' + v.toFixed(2));
  const pct = (v) => v.toFixed(1) + '%';

  const calcRoot = document.querySelector('.calc-layout[data-calc]');
  if (!calcRoot) return;
  const calcId = calcRoot.dataset.calc;
  let fired = false;

  function setOut(main, sub, r1, r2, r3, r4, note, isNeg = false) {
    const mEl = $('res-main');
    if (mEl) {
      mEl.textContent = main;
      mEl.classList.toggle('negative', isNeg);
    }
    if ($('res-sub')) $('res-sub').textContent = sub;
    if ($('r1')) $('r1').textContent = r1;
    if ($('r2')) $('r2').textContent = r2;
    if ($('r3')) $('r3').textContent = r3;
    if ($('r4')) $('r4').textContent = r4;
    if ($('res-note')) $('res-note').textContent = note;
  }

  function runCalc() {
    switch (calcId) {
      case 'whatnot-fee-calculator': {
        const price = num('price', 45), ship = num('ship', 5.95), taxRate = num('tax', 7);
        const tier = num('tier', 0.08), cogs = num('cogs', 18), pack = num('pack', 1.5);
        const tax = price * (taxRate / 100);
        const totalBuyer = price + ship + tax;
        const comm = price * tier;
        const proc = totalBuyer * 0.029 + 0.30;
        const fees = comm + proc;
        const profit = price - fees - cogs - pack;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        const roi = cogs > 0 ? (profit / cogs) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit per Whatnot Order (' + pct(margin) + ' margin)',
          money(fees), money(comm), money(proc), pct(roi),
          'Whatnot charges ' + (tier * 100).toFixed(2) + '% commission on item price only, plus 2.9% + $0.30 on the full buyer total (' + money(totalBuyer) + ').',
          profit < 0
        );
        break;
      }
      case 'tiktok-shop-profit': {
        const price = num('price', 34), ship = num('ship', 4.99), ref = num('ref', 0.06);
        const aff = num('aff', 10) / 100, promo = num('promo', 0) / 100, cogs = num('cogs', 9), sellerShip = num('sellerShip', 4.5);
        const feeBase = price + ship;
        const refFee = feeBase * ref;
        const affFee = price * aff;
        const promoFee = feeBase * promo;
        const totalFees = refFee + affFee + promoFee;
        const profit = price + ship - totalFees - cogs - sellerShip;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit per TikTok Shop Order (' + pct(margin) + ' margin)',
          money(totalFees), money(refFee), money(affFee), money(promoFee),
          'Includes ' + (ref * 100).toFixed(0) + '% referral fee on item + buyer shipping, plus creator affiliate and optional Smart Promotion fees.',
          profit < 0
        );
        break;
      }
      case 'depop-fee-calculator': {
        const price = num('price', 40), ship = num('ship', 6.49), boost = num('boost', 0);
        const cogs = num('cogs', 12), sellerShip = num('sellerShip', 0);
        const proc = (price + ship) * 0.033 + 0.45;
        const boostFee = boost ? (price + ship) * 0.08 : 0;
        const fees = proc + boostFee;
        const payout = price - fees - sellerShip;
        const profit = payout - cogs;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit on Depop US (' + pct(margin) + ' margin)',
          money(fees), money(proc), money(boostFee), money(payout),
          boost ? 'Boosted Listing adds 8% on item + shipping. Without boost you keep ' + money(profit + boostFee) + '.' : 'Depop US charges 0% selling fee, only 3.3% + $0.45 payment processing.',
          profit < 0
        );
        break;
      }
      case 'mercari-fee-calculator': {
        const price = num('price', 50), ship = num('ship', 7.99), cogs = num('cogs', 18), pack = num('pack', 1.5);
        const fee = (price + ship) * 0.10;
        const payout = price - fee;
        const profit = payout - cogs - pack;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        const roi = cogs > 0 ? (profit / cogs) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit on Mercari (' + pct(margin) + ' margin)',
          money(fee), money(payout), pct(margin), pct(roi),
          'Mercari charges a flat 10% selling fee on item price plus buyer-paid shipping (' + money(price + ship) + ' fee base).',
          profit < 0
        );
        break;
      }
      case 'poshmark-fee-calculator': {
        const price = num('price', 45), shipDisc = num('shipDisc', 0), cogs = num('cogs', 14), pack = num('pack', 1);
        const fee = price < 15 ? 2.95 : price * 0.20;
        const payout = price - fee - shipDisc;
        const profit = payout - cogs - pack;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        const minList = (cogs + pack + shipDisc) / 0.80;
        setOut(
          money(profit),
          'Net Profit on Poshmark (' + pct(margin) + ' margin)',
          money(fee), money(payout), pct(margin), money(minList),
          'Poshmark takes $2.95 flat under $15 and 20% at $15+. Minimum break-even list price is ' + money(minList) + '.',
          profit < 0
        );
        break;
      }
      case 'stockx-payout-calculator': {
        const price = num('price', 240), levelFee = num('level', 0.09), ship = num('ship', 4.00), cogs = num('cogs', 165);
        const transFee = price * levelFee;
        const procFee = price * 0.03;
        const totalFees = transFee + procFee + ship;
        const payout = price - totalFees;
        const profit = payout - cogs;
        const roi = cogs > 0 ? (profit / cogs) * 100 : 0;
        setOut(
          money(profit),
          'Net Sneaker/Item Profit (' + pct(roi) + ' ROI)',
          money(payout), money(transFee), money(procFee), money(totalFees),
          'Includes ' + (levelFee * 100).toFixed(1) + '% Seller Level fee + 3% payment processing + ' + money(ship) + ' seller shipping.',
          profit < 0
        );
        break;
      }
      case 'ebay-fee-calculator': {
        const price = num('price', 60), buyerShip = num('buyerShip', 8), fvfRate = num('fvf', 13.6) / 100;
        const adRate = num('adRate', 4) / 100, cogs = num('cogs', 20), actualShip = num('actualShip', 7.5);
        const totalSale = price + buyerShip;
        const fvf = totalSale * fvfRate + 0.40;
        const adFee = totalSale * adRate;
        const totalFees = fvf + adFee;
        const profit = totalSale - totalFees - cogs - actualShip;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit on eBay (' + pct(margin) + ' margin)',
          money(totalFees), money(fvf), money(adFee), pct(cogs > 0 ? (profit / cogs) * 100 : 0),
          'eBay calculates both Final Value Fee and Promoted Listings fee on item + shipping + sales tax.',
          profit < 0
        );
        break;
      }
      case 'multi-platform-compare': {
        const price = num('price', 50), ship = num('ship', 6), cogs = num('cogs', 18);
        const depop = price - ((price + ship) * 0.033 + 0.45) - cogs;
        const tiktok = price - ((price + ship) * 0.06) - cogs;
        const mercari = price - ((price + ship) * 0.10) - cogs;
        const whatnot = price - (price * 0.08 + (price + ship) * 0.029 + 0.30) - cogs;
        const ebay = price - ((price + ship) * 0.136 + 0.40) - cogs;
        const posh = price - (price < 15 ? 2.95 : price * 0.20) - cogs;
        const list = [
          ['Depop US', depop], ['TikTok Shop', tiktok], ['Mercari', mercari],
          ['Whatnot', whatnot], ['eBay', ebay], ['Poshmark', posh]
        ].sort((a, b) => b[1] - a[1]);
        const best = list[0], worst = list[list.length - 1];
        setOut(
          best[0] + ': ' + money(best[1]),
          'Highest Net Profit (beats ' + worst[0] + ' by ' + money(best[1] - worst[1]) + ')',
          'Depop: ' + money(depop), 'TikTok: ' + money(tiktok), 'Whatnot: ' + money(whatnot), 'eBay/Posh: ' + money(ebay) + ' / ' + money(posh),
          'Mercari net profit: ' + money(mercari) + '. Assumes buyer pays ' + money(ship) + ' shipping and standard 2027 base seller tiers.',
          best[1] < 0
        );
        break;
      }
      case 'etsy-fee-calculator': {
        const price = num('price', 36), ship = num('ship', 5), offsite = num('offsite', 0) / 100;
        const cogs = num('cogs', 11), actualShip = num('actualShip', 4.75);
        const total = price + ship;
        const trans = total * 0.065;
        const proc = total * 0.03 + 0.25;
        const listFee = 0.20;
        const offFee = total * offsite;
        const fees = trans + proc + listFee + offFee;
        const profit = total - fees - cogs - actualShip;
        const margin = price > 0 ? (profit / price) * 100 : 0;
        setOut(
          money(profit),
          'Net Profit per Etsy Order (' + pct(margin) + ' margin)',
          money(fees), money(trans + listFee), money(proc), money(offFee),
          'Includes $0.20 listing + 6.5% transaction + 3% + $0.25 Etsy Payments' + (offsite > 0 ? ' + ' + (offsite * 100) + '% Offsite Ads.' : '.'),
          profit < 0
        );
        break;
      }
      case 'pod-profit-calculator': {
        const price = num('price', 28), buyerShip = num('buyerShip', 4.99), blank = num('blank', 11.5);
        const podShip = num('podShip', 4.75), mktRate = num('mktRate', 10) / 100, adCost = num('adCost', 3);
        const rev = price + buyerShip;
        const mktFees = rev * mktRate + 0.45;
        const profit = rev - blank - podShip - mktFees - adCost;
        const margin = rev > 0 ? (profit / rev) * 100 : 0;
        const per100 = profit * 100;
        setOut(
          money(profit),
          'Net Profit per POD Shirt/Mug (' + pct(margin) + ' margin)',
          money(blank + podShip), money(mktFees), money(per100), money(profit + adCost),
          'Selling 100 units/month at this margin nets ' + money(per100) + '/month. Max break-even ad CPA is ' + money(profit + adCost) + '.',
          profit < 0
        );
        break;
      }
      case 'handmade-pricing-calculator': {
        const mat = num('mat', 8.5), mins = num('mins', 35), wage = num('wage', 22), over = num('over', 3.5), mult = num('mult', 2.2);
        const labor = (mins / 60) * wage;
        const baseCost = mat + labor + over;
        const wholesale = baseCost * 1.6;
        const retail = baseCost * mult;
        const profit = retail - baseCost;
        const margin = retail > 0 ? (profit / retail) * 100 : 0;
        setOut(
          money(retail),
          'Recommended Retail Price (' + pct(margin) + ' gross margin)',
          money(baseCost), money(labor), money(wholesale), money(profit),
          'True cost (materials + labor + overhead) is ' + money(baseCost) + '. Never price wholesale below ' + money(wholesale) + '.',
          profit < 0
        );
        break;
      }
      case 'shipping-dim-weight': {
        const l = num('len', 14), w = num('wid', 10), h = num('hei', 8), actual = num('wt', 3.5), div = num('carrier', 166);
        const cubic = l * w * h;
        const dimWt = Math.ceil(cubic / div);
        const billable = Math.max(Math.ceil(actual), dimWt);
        const isDim = dimWt > Math.ceil(actual);
        const estCost = 5.5 + billable * 1.15;
        setOut(
          billable + ' lbs Billable',
          isDim ? 'DIM Weight Triggered (exceeds actual weight)' : 'Actual Weight Used (no DIM penalty)',
          dimWt + ' lbs', Math.ceil(actual) + ' lbs', cubic.toFixed(0) + ' cu in', '~' + money(estCost),
          isDim ? 'Trimming box height by just 2 inches can drop your billable weight and save $2 to $5 per shipment.' : 'Your box is compact enough to avoid carrier dimensional weight surcharges.',
          false
        );
        break;
      }
      case 'breakeven-roas-calculator': {
        const price = num('price', 55), cogs = num('cogs', 14), ship = num('ship', 6), feePct = num('feePct', 6) / 100, targetProf = num('targetProf', 20) / 100;
        const fees = price * feePct + 0.30;
        const contrib = price - cogs - ship - fees;
        const margin = price > 0 ? (contrib / price) * 100 : 0;
        const beRoas = contrib > 0 ? price / contrib : 0;
        const targetRoas = (contrib - price * targetProf) > 0 ? price / (contrib - price * targetProf) : 0;
        setOut(
          beRoas > 0 ? beRoas.toFixed(2) + 'x ROAS' : 'Unprofitable',
          'Break-Even ROAS (Max CPA: ' + money(Math.max(0, contrib)) + ')',
          money(contrib), pct(margin), targetRoas > 0 ? targetRoas.toFixed(2) + 'x' : 'N/A', money(fees),
          'Any ad campaign above ' + beRoas.toFixed(2) + 'x ROAS makes money. To hit a ' + (targetProf * 100).toFixed(0) + '% net profit target, aim for ' + (targetRoas > 0 ? targetRoas.toFixed(2) + 'x' : 'higher margin') + '.',
          contrib <= 0
        );
        break;
      }
      case 'lot-flip-roi-calculator': {
        const lotCost = num('lotCost', 400), items = num('items', 40), sellThru = num('sellThru', 75) / 100;
        const avgSale = num('avgSale', 28), feePct = num('feePct', 13) / 100;
        const sellable = Math.floor(items * sellThru);
        const netPerItem = avgSale * (1 - feePct) - 0.35;
        const totalRev = sellable * netPerItem;
        const profit = totalRev - lotCost;
        const roi = lotCost > 0 ? (profit / lotCost) * 100 : 0;
        const beItems = netPerItem > 0 ? Math.ceil(lotCost / netPerItem) : 0;
        setOut(
          money(profit),
          'Projected Lot Net Profit (' + pct(roi) + ' ROI)',
          beItems + ' items', money(netPerItem), sellable + ' sold', money(totalRev),
          'You break even after selling ' + beItems + ' items (out of ' + sellable + ' expected sellable). Every item after that is pure profit.',
          profit < 0
        );
        break;
      }
      case 'return-rate-impact': {
        const orders = num('orders', 150), price = num('price', 45), profitPer = num('profitPer', 14);
        const retRate = num('retRate', 10) / 100, retCost = num('retCost', 11);
        const returned = Math.round(orders * retRate);
        const kept = orders - returned;
        const grossProfit = orders * profitPer;
        const lostFromReturns = returned * (profitPer + retCost);
        const netProfit = kept * profitPer - returned * retCost;
        const cutPct = grossProfit > 0 ? (lostFromReturns / grossProfit) * 100 : 0;
        setOut(
          money(netProfit),
          'True Monthly Net Profit After Returns',
          money(lostFromReturns), returned + ' returns', pct(cutPct), money(grossProfit),
          'A ' + (retRate * 100).toFixed(0) + '% return rate wipes out ' + pct(cutPct) + ' of your profit (' + money(lostFromReturns) + '/mo) due to lost margin + return shipping/restocking.',
          netProfit < 0
        );
        break;
      }
      case 'reseller-income-planner': {
        const goal = num('goal', 2500), avgProf = num('avgProf', 18), avgCogs = num('avgCogs', 10), sellRate = num('sellRate', 65) / 100;
        const salesNeeded = avgProf > 0 ? Math.ceil(goal / avgProf) : 0;
        const dailySales = salesNeeded / 30;
        const listingsNeeded = sellRate > 0 ? Math.ceil(salesNeeded / sellRate) : 0;
        const dailyList = listingsNeeded / 30;
        const sourcing = listingsNeeded * avgCogs;
        setOut(
          salesNeeded + ' Sales / Mo',
          dailySales.toFixed(1) + ' sales/day to net ' + money(goal) + '/month',
          listingsNeeded + ' listings', dailyList.toFixed(1) + ' / day', money(sourcing), money(avgProf),
          'At a ' + (sellRate * 100).toFixed(0) + '% monthly sell-through rate, list ~' + Math.ceil(dailyList) + ' items/day and budget ' + money(sourcing) + '/mo for sourcing.',
          false
        );
        break;
      }
    }
  }

  calcRoot.querySelectorAll('input, select').forEach((el) => {
    el.addEventListener('input', () => {
      runCalc();
      if (!fired && typeof gtag === 'function') {
        fired = true;
        gtag('event', 'calculator_used', { calculator_name: calcId });
      }
    });
  });

  calcRoot.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = JSON.parse(btn.dataset.preset || '{}');
      Object.keys(data).forEach((k) => {
        if ($(k)) $(k).value = data[k];
      });
      runCalc();
      if (typeof gtag === 'function') {
        gtag('event', 'calculator_used', { calculator_name: calcId, preset: btn.textContent.trim() });
      }
    });
  });

  runCalc();
})();
