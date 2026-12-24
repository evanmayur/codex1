// Nutan's project presentation extends the shared case-study page and its project navigation.
(() => {
  const main = document.querySelector('main.cs');
  main.classList.add('nutan');
  const root = main.querySelector('[data-cs-extra]');
  const project = window.CASE_STUDIES.find(study => study.presentation === 'nutan');
  const metrics = project.figures.items;
  const dir = '../../assets/img/studies/nutan/';
  const [web, instagram, facebook] = project.facts.filter(fact => fact.href).map(fact => fact.href);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = name => `<img class="nr-icon" alt="" src="${dir}${name}.svg" width="20" height="20" loading="lazy">`;
  const photo = (name, alt, cls = '') => `<img class="${cls}" src="${dir}${name}.webp" alt="${alt}" loading="lazy" decoding="async">`;
  const external = (url, label, cls = '') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener">${label}<span aria-hidden="true"> ↗</span></a>`;
  const scope = items => `<details class="nr-scope"><summary>Scope of work</summary><ul>${items.split('|').map(item => `<li>${item}</li>`).join('')}</ul></details>`;
  const sections = (type, surface, category, title, desc, content) => {
    const section = document.createElement('section');
    section.className = `section nr-section nr-${type}`;
    section.id = 'nr-' + type;
    section.dataset.surface = surface;
    section.setAttribute('aria-labelledby', section.id + '-title');
    section.innerHTML = `<div class="shell"><div class="nr-heading"><div><span class="eyebrow">${category}</span><h2 id="${section.id}-title" class="t-display">${title}</h2></div>${desc ? `<p>${desc}</p>` : ''}</div>${content}</div>`;
    root.appendChild(section);
    return section;
  };
  const number = (value, unit) => `<span class="nr-number" role="img" aria-label="${value}${unit}" data-number="${value}"><span aria-hidden="true">${value}</span><small aria-hidden="true">${unit}</small></span>`;
  const topics = ['Social Media', 'Meta Ads', 'Google Ads', 'SEO', 'GEO', 'Web Design', 'Web Development', 'E-Commerce'];
  main.querySelector('[data-cs-facts]').insertAdjacentHTML('afterend', `<ul class="nr-tags" aria-label="Services">${topics.map(t => `<li>${t}</li>`).join('')}</ul>`);
  main.querySelector('[data-cs=live]').querySelectorAll('.btn__label').forEach(label => label.textContent = 'Visit Live Website');
  renderCover();
  main.querySelectorAll('.cs-figure__value').forEach((value, i) => {value.innerHTML = number(metrics[i].value, metrics[i].unit)});

  function renderCover() {
    const hero = main.querySelector('.cs-hero');
    hero.dataset.surface = 'paper';
    const shell = hero.querySelector('.cs-hero__inner');
    const split = hero.querySelector('.cs-hero__split');
    const title = split.querySelector('h1');
    const copy = split.querySelector('.cs-hero__side');
    const stage = hero.querySelector('[data-cs-stage]');
    const text = document.createElement('div');
    text.className = 'nr-cover-copy';
    text.append(title, copy);
    split.append(text, stage);
    const [first, ...rest] = project.title.split(' ');
    title.replaceChildren(document.createTextNode(first+' '),document.createElement('br'),document.createTextNode(rest.join(' ')));
    copy.querySelector('.cs-hero__intro').textContent = 'A machinery catalogue, paid campaigns and social content built around how buyers discover equipment and choose a supplier.';
    stage.innerHTML = `<figure class="nr-cover-art" aria-label="Nutan Refrigeration website previews">
      <div class="nr-cover-desktop"><img src="${dir}home-desktop.webp" alt="Nutan website homepage on desktop" fetchpriority="high" decoding="async"></div>
      <div class="nr-cover-mobile"><img src="${dir}product-mobile.webp" alt="Nutan product page on mobile" decoding="async"></div>
    </figure>`;
    const rail = document.createElement('dl');
    rail.className = 'nr-cover-results';
    rail.setAttribute('aria-label','Project results');
    ['Meta Ads ROAS','Google Ads ROAS','Monthly social views','Monthly revenue growth'].forEach((label,i) => {
      const metric = metrics[i];
      rail.insertAdjacentHTML('beforeend',`<div><dt>${label}</dt><dd>${metric.value}<small>${metric.unit}</small></dd></div>`);
    });
    shell.appendChild(rail);
  }

  const profileLinks = `<div class="nr-links">${external(instagram, icon('instagram')+' Instagram')}${external(facebook, icon('facebook')+' Facebook')}</div>`;
  const monthlyViews = metrics.find(metric => metric.label === 'Monthly Social Media Views');
  const scaleMax = Math.ceil(Number(monthlyViews.value));
  const dashboard = sections('dashboard','void','Analytics','Performance at a Glance.','These charts visualise the reported campaign returns, indexed revenue and monthly social views.', `
    <div class="nr-dashboard-grid"></div>
    <article class="nr-view-strip"><div><span class="nr-kicker">Social media dashboard · @nutancooling</span><h3>${number(monthlyViews.value,monthlyViews.unit)} <span>monthly views</span></h3>${profileLinks}</div>
    <figure class="nr-views-chart"><figcaption>Monthly social views <strong>${monthlyViews.value}${monthlyViews.unit}</strong></figcaption>
      <div class="nr-views-plot" aria-hidden="true"><div class="nr-views-bar" style="width:${Number(monthlyViews.value) / scaleMax * 100}%"></div></div>
      <div class="nr-axis" aria-hidden="true"><span>0</span><span>${scaleMax / 2}${monthlyViews.unit}</span><span>${scaleMax}${monthlyViews.unit}</span></div>
    </figure></article>`);
  const charts = main.querySelector('.cs-charts');
  dashboard.querySelector('.nr-dashboard-grid').append(...charts.children);
  charts.remove();
  const chartNotes = [
    ['₹43.33 in attributed revenue for every ₹1 spent on Meta Ads.', '₹20.56 in attributed revenue for every ₹1 spent on Google Ads.'],
    ['Original monthly revenue, indexed to 100.', '150 on the same index, a 50% increase.']
  ];
  dashboard.querySelectorAll('.cs-chart').forEach((figure, i) => {
    figure.insertAdjacentHTML('beforeend', `<div class="nr-axis" aria-hidden="true"><span>0</span><span>${i ? '75' : '25×'}</span><span>${i ? '150' : '50×'}</span></div><p class="nr-chart-note">${i ? '+50% monthly revenue growth' : 'Attributed revenue per ₹1 spent'}</p>`);
    figure.querySelectorAll('.cs-chart__row').forEach((line, j) => {
      if (!i) line.firstChild.insertAdjacentHTML('afterbegin',icon(j ? 'google-ads' : 'meta'));
      line.tabIndex = 0;
      const tip = document.createElement('span');
      tip.className = 'nr-tip';
      tip.setAttribute('role','tooltip');
      tip.id = `nr-tip-${i}-${j}`;
      tip.textContent = chartNotes[i][j];
      line.setAttribute('aria-describedby',tip.id);
      line.appendChild(tip);
    });
  });

  sections('social','light','Social media management','Making Industrial Content Engaging.',
    'We turned machinery demonstrations into content for entrepreneurs and business owners. Product applications, customer visits and installation footage show what each machine does in a working business.', `
    <strong>@nutancooling</strong>
    ${profileLinks}
    ${scope('Instagram and Facebook management|Social media strategy|Content planning and scheduling|Creative direction|Reels and short-form video production|Product demonstration videos|Customer testimonials and live reviews|Delivery and installation content|Promotional campaigns|Graphic design and advertising creatives|Audience engagement|Monthly performance monitoring')}`);

  function returnPanel(i) {
    const m = metrics[i];
    return `<div class="nr-return"><div class="nr-brand">${icon(i ? 'google-ads':'meta')}${m.label}</div>${number(m.value,m.unit)}<p>Every ₹1 spent generated ₹${m.value} in attributed revenue.</p>
      <details class="nr-ratio"><summary>Compare spend and return</summary><div><span>Ad spend <b>₹1</b></span><i style="--extent:${100/Number(m.value)}%"></i><span>Attributed revenue <b>₹${m.value}</b></span><i style="--extent:100%"></i></div></details></div>`;
  }
  sections('meta','paper','Meta performance marketing','Turning Attention into Business.',
    'We managed advertising across Facebook and Instagram. Audience research, creative testing and campaign optimisation helped connect machinery buyers with the products they were considering.', `
    <div class="nr-pair">${returnPanel(0)}<img class="nr-meta-art" src="${dir}meta-ads.webp" width="1536" height="1024" loading="lazy" decoding="async" alt="A cobalt Meta loop connects a Facebook feed ad and an Instagram Reel."></div>
    ${scope('Meta Ads Manager|Facebook advertising|Instagram advertising|Campaign planning and execution|Lead generation campaigns|Audience research and targeting|Creative testing|Retargeting strategy|Campaign optimisation|Performance monitoring|Conversion tracking|Return on ad spend analysis')}`);
  const google = sections('google','light','Google Ads management','Capturing High-Intent Customers.',
    'We built search campaigns around what buyers ask for when they are ready to compare equipment. Keyword targeting and landing pages connected searches for machinery and beverage production lines with the catalogue.', `
    <div class="nr-pair">${returnPanel(1)}<div class="nr-console nr-ad"><span class="nr-kicker">Illustrative search advertisement</span><div class="nr-query"><span aria-hidden="true">⌕</span><strong></strong></div>
    <span class="nr-kicker">Sponsored preview · nutancooling.com</span><h3>Explore Nutan beverage machinery</h3><p>Compare machinery and request specifications for your setup.</p><div class="nr-options"></div></div></div>
    ${scope('Google Ads management|Search advertising campaigns|Keyword research|Commercial intent targeting|Location-based targeting|Negative keyword optimisation|Advertising copywriting|Landing page optimisation|Conversion tracking|Campaign performance analysis|Budget optimisation')}`);

  const keywords = ['Soda Machine Manufacturer in India','Best Soda Machine Manufacturer in Bhavnagar','Water Bottling Plant Manufacturer','Automatic Bottle Filling Machine','Semi Automatic Soda Bottling Plant','Complete Water Bottling Plant','Juice Bottling Plant Manufacturer','Beverage Processing Machinery','Commercial RO Plant Manufacturer','Soda Filling and Capping Machine'];
  const seo = sections('seo','paper','Search engine optimisation','Building Organic Visibility.',
    'We organised the catalogue around the words buyers use for machines, processes and locations. Technical SEO, product-page content and local search work supported the route from a product question to an enquiry.', `
    <div class="nr-search-layout"><div class="nr-console"><span class="nr-kicker">Illustrative search preview</span><div class="nr-query"><span aria-hidden="true">⌕</span><strong></strong></div>
    <div class="nr-result"><div><span>nutancooling.com › machinery</span><h3></h3><p></p>${external(web+'products','View catalogue')}</div>${photo('bottling','Machinery catalogue preview')}</div></div>
    <div><h3 class="t-heading">Target keywords</h3><div class="nr-options"></div></div></div>
    ${scope('Technical SEO|On-page SEO|Off-page SEO strategy|Keyword research and mapping|Competitor analysis|Product and category page optimisation|Meta titles and descriptions|Internal linking|Image optimisation|Structured data and schema markup|Website speed and Core Web Vitals optimisation|Local SEO|Google Business Profile optimisation|Search-friendly content development')}`);

  const prompts = ['Who manufactures soda machines in India?','Find a water bottling plant manufacturer in Gujarat.','Which company provides complete beverage bottling solutions?','Where can I buy a semi-automatic soda bottling plant?','Find a soda machine manufacturer in Bhavnagar.'];
  const platforms = [['chatgpt','ChatGPT'],['gemini','Google Gemini'],['google','Google AI Overviews'],['perplexity','Perplexity'],['copilot','Microsoft Copilot']];
  const geo = sections('geo','void','Generative engine optimisation','Beyond Traditional Search.',
    'Optimising for the Future of Discovery. We structured product information, brand details and answers to buyer questions for AI-driven research into machinery and suppliers.', `
    <div class="nr-search-layout"><div class="nr-console nr-ai"><span class="nr-kicker">Illustrative AI search experience</span><div class="nr-platforms" aria-label="Choose a target platform"></div><div class="nr-query"><strong></strong></div>
    <div class="nr-entities"><span>Nutan Refrigeration</span><b></b><span>Bhavnagar, Gujarat</span></div><p class="nr-ai-caption"></p></div>
    <div><h3 class="t-heading">Example buyer prompts</h3><div class="nr-options"></div></div></div>
    ${scope('Generative Engine Optimisation|AI search visibility strategy|Answer Engine Optimisation|Brand entity optimisation|Semantic SEO|Conversational keyword research|AI-friendly website content|Structured product information|Frequently asked questions|Topical authority development|Brand consistency across platforms|Machine-readable content structure|Structured data implementation')}`);

  function choices(host, values, renderLabel, select) {
    const buttons = values.map((value,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = renderLabel(value);
      button.addEventListener('click', () => activate(i,true));
      host.appendChild(button);
      return button;
    });
    function activate(i,interactive) {
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
      select(values[i],i,interactive);
    }
    activate(0,false);
  }
  const typing = new WeakMap();
  function typeText(target, text, animate) {
    cancelAnimationFrame(typing.get(target));
    target.setAttribute('aria-label',text);
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden','true');
    target.replaceChildren(visual);
    if (!animate || reduced()) {visual.textContent = text;return}
    const start = performance.now();
    const frame = now => {
      const n = Math.min(text.length,Math.ceil((now-start)/12));
      visual.textContent = text.slice(0,n);
      if (n < text.length) typing.set(target,requestAnimationFrame(frame));
    };
    typing.set(target,requestAnimationFrame(frame));
  }
  choices(google.querySelector('.nr-options'),['Soda machines','Bottling plants','Beverage machinery'],v=>v,(v,i,clicked)=>{
    typeText(google.querySelector('.nr-query strong'),v,clicked);
    google.querySelector('.nr-ad h3').textContent=['Nutan soda fountain machines','Explore Nutan bottling plants','Compare Nutan beverage machinery'][i];
  });
  const titles = ['Soda fountain machines','Soda machines in Bhavnagar','Water bottling plants','Automatic bottle filling','Semi-automatic soda bottling','Complete bottling setups','Juice bottling machinery','Beverage processing machinery','Commercial RO plants','Soda filling and capping'];
  choices(seo.querySelector('.nr-options'),keywords,v=>v,(v,i,clicked)=>{
    typeText(seo.querySelector('.nr-query strong'),v,clicked);
    seo.querySelector('.nr-result h3').textContent=titles[i]+' | Nutan Refrigeration';
    seo.querySelector('.nr-result p').textContent='Explore equipment options and ask Nutan about specifications for your production setup.';
  });
  choices(geo.querySelector('.nr-platforms'),platforms,p=>icon(p[0])+p[1],p=>{
    geo.querySelector('.nr-ai-caption').textContent='Example prompt for '+p[1]+'. The diagram shows the brand information a buyer might need.';
  });
  choices(geo.querySelector('.nr-options'),prompts,v=>v,(v,i,clicked)=>{
    typeText(geo.querySelector('.nr-query strong'),v,clicked);
    geo.querySelector('.nr-entities b').textContent=['Soda machines','Water bottling plants','Beverage bottling','Semi-automatic plants','Soda machines'][i];
  });

  const website = sections('website','light','Website design & development','Built to Showcase. Designed to Convert.',
    'We designed and developed a catalogue and e-commerce website for Nutan’s machinery range. Buyers can browse categories, compare machines, read product specifications and make an enquiry from desktop or mobile.', `
    <div class="nr-site-tools"><div class="nr-page-options nr-options" aria-label="Website page"></div><div class="nr-device-options nr-options" aria-label="Preview device"></div></div>
    <div class="nr-studio"><div class="nr-device"><div class="nr-browser-bar"><i></i><i></i><i></i><span></span></div><div class="nr-viewport" tabindex="0" data-lenis-prevent role="region" aria-label="Scrollable website screenshot"><img loading="lazy" decoding="async" width="1360" height="1680"></div></div></div>
    <div class="nr-site-footer"><p>Scroll inside the device to explore the captured page.</p>${external(web,'Visit Live Website','nr-action')}</div>
    ${scope('Website strategy and planning|Custom UI/UX design|Frontend and backend development|Product catalogue development|E-commerce functionality|Product category architecture|Individual product pages and specifications|Customer enquiries|WhatsApp integration|Mobile responsiveness|Search engine optimisation|Website performance optimisation|Conversion-focused user experience')}`);
  const pages = [['Homepage','home','/'],['Product listing','catalogue','/products'],['Product detail','product','/products/1-3-soda-bottling-plant']];
  let pageIndex = 0, device = 'Desktop';
  function showScreen() {
    const [label, file, path] = pages[pageIndex];
    const mobile = device === 'Mobile';
    const frame = website.querySelector('.nr-device');
    frame.dataset.device = device;
    const scroll = frame.querySelector('.nr-viewport');
    const img = scroll.querySelector('img');
    img.src = dir+file+(mobile ? '-mobile' : '-desktop')+'.webp';
    img.width = mobile ? 390 : 1360;
    img.height = mobile ? 1600 : 1680;
    img.alt = label+' on the Nutan Refrigeration website, '+device.toLowerCase()+' view';
    scroll.scrollTop = 0;
    frame.querySelector('.nr-browser-bar span').textContent='nutancooling.com'+path;
  }
  choices(website.querySelector('.nr-page-options'),pages,p=>p[0],(p,i)=>{pageIndex=i;showScreen()});
  choices(website.querySelector('.nr-device-options'),['Desktop','Laptop','Mobile'],v=>v,v=>{device=v;showScreen()});

  const journey = ['Brand Awareness','Product Discovery','Customer Engagement','Lead Generation','Customer Conversion','Revenue Growth'];
  const services = [
    ['Social Media Management',[0,2],'Social posts introduce the machinery and give buyers a place to ask questions.'],
    ['Content Creation',[0,1,2],'Demonstrations and customer visits let buyers see equipment operating in a real business.'],
    ['Meta Advertising',[0,2,3],'Product creatives and retargeting bring interested audiences back to an enquiry.'],
    ['Google Advertising',[1,3],'Search campaigns meet a buyer’s product-specific query with a relevant landing page.'],
    ['Search Engine Optimisation',[1,3],'Searchable categories and product pages lead buyers from a machine name to its specifications.'],
    ['Generative Engine Optimisation',[0,1],'Structured brand and product information supports conversational supplier research.'],
    ['Website Development',[1,2,3],'The catalogue connects product comparisons and specifications with the enquiry form.'],
    ['E-Commerce',[3,4,5],'The commerce experience helps a buyer shortlist machinery and take the next step toward a purchase.']
  ];
  const channelGroups = [
    ['Content & community', [0,1]], ['Paid advertising', [2,3]],
    ['Search visibility', [4,5]], ['Digital commerce', [6,7]]
  ];
  const strategy = sections('strategy','paper','Our digital growth strategy','One Brand. Multiple Growth Channels.',
    'Select a service to see where it supports the customer journey.', `
    <div class="nr-network">
      <div class="nr-hub">${photo('logo','')}<strong>Nutan Refrigeration</strong></div>
      ${channelGroups.map(([group,indices])=>`<fieldset class="nr-channel-group"><legend>${group}</legend>
        ${indices.map(i=>`<button type="button" data-service="${i}" aria-controls="nr-service-detail">${services[i][0]}</button>`).join('')}
      </fieldset>`).join('')}
    </div>
    <div class="nr-service-detail" id="nr-service-detail" data-surface="void">
      <div aria-live="polite" aria-atomic="true"><h3 class="t-title"></h3><p class="nr-journey-note"></p></div>
      <div><h4>Customer journey</h4><ol class="nr-journey">${journey.map(stage=>`<li>${stage}</li>`).join('')}</ol></div>
    </div>`);
  const detail = strategy.querySelector('.nr-service-detail');
  const channels = strategy.querySelectorAll('[data-service]');
  function selectChannel(index) {
    const [name, stages, description] = services[index];
    channels.forEach(button=>button.setAttribute('aria-pressed', String(Number(button.dataset.service) === index)));
    detail.querySelector('h3').textContent=name;
    detail.querySelector('.nr-journey-note').textContent=description;
    detail.querySelectorAll('.nr-journey li').forEach((li,i)=>{
      const active=stages.includes(i);
      li.classList.toggle('is-active',active);
      li.setAttribute('aria-label',li.textContent+(active?', supported by this service':''));
    });
  }
  channels.forEach(button=>button.addEventListener('click',()=>selectChannel(Number(button.dataset.service))));
  selectChannel(0);

  // Offset the glass layers against the stationary diagram as it crosses the viewport.
  const network = strategy.querySelector('.nr-network');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let glassFrame = 0;
  function paintGlass() {
    glassFrame = 0;
    const rect = network.getBoundingClientRect();
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    network.style.setProperty('--nr-drift', (Math.min(1, Math.max(0, progress)) * 2 - 1).toFixed(4));
  }
  function queueGlass() {
    if (!glassFrame) glassFrame = requestAnimationFrame(paintGlass);
  }
  function syncGlassMotion() {
    const active = motion.matches && network.classList.contains('nr-onscreen');
    if (active) {
      window.addEventListener('scroll', queueGlass, {passive:true});
      window.addEventListener('resize', queueGlass);
      queueGlass();
    } else {
      window.removeEventListener('scroll', queueGlass);
      window.removeEventListener('resize', queueGlass);
      cancelAnimationFrame(glassFrame);
      glassFrame = 0;
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      network.classList.toggle('nr-onscreen', entry.isIntersecting);
      syncGlassMotion();
    }, {rootMargin:'40px'}).observe(network);
    motion.addEventListener('change', syncGlassMotion);
  }

  sections('impact','accent','Business impact','From Visibility to Revenue.',
    'Creative content, paid advertising, organic search, AI search optimisation and digital commerce contributed to a 50% increase in monthly revenue for Nutan Refrigeration.', `
    <div class="nr-impact-main">${number('+50','%')}<strong>Monthly Revenue Growth</strong></div><div class="nr-summary">${metrics.map(m=>`<div>${number(m.value,m.unit)}<span>${m.label}</span></div>`).join('')}</div>`);
  const closing = document.querySelector('.site-footer .footer__close');
  const title = closing.querySelector('.t-display');
  const h2 = document.createElement('h2');
  h2.className='t-display';
  h2.textContent='Ready to Be Our Next Success Story?';
  title.replaceWith(h2);
  h2.insertAdjacentHTML('afterend','<p>From building your digital presence to scaling your business through performance marketing, we create digital experiences designed for measurable growth.</p>');
  closing.querySelectorAll('.btn').forEach((link,i)=>link.querySelectorAll('.btn__label').forEach(label=>label.textContent=i ? 'Explore More Work' : 'Let’s Grow Your Brand'));

  // Keep the final figures readable before enhancement and for reduced motion.
  function count(node) {
    const raw = node.dataset.number;
    const value = Number(raw), precision = (raw.split('.')[1] || '').length;
    const span = node.firstElementChild, prefix = raw.startsWith('+') ? '+' : '';
    const start = performance.now();
    function update(now) {
      const p = reduced() ? 1 : Math.min(1,(now-start)/950);
      span.textContent = p === 1 ? raw : prefix+(value*(1-(1-p)**3)).toFixed(precision);
      if (p < 1) requestAnimationFrame(update);
    }
    update(start);
  }
  if (!reduced() && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if (!isIntersecting) return;
      observer.unobserve(target);
      target.classList.add('nr-visible');
      if (target.matches('.nr-number')) count(target);
      if (target.matches('.nr-query')) {
        const text = target.querySelector('strong');
        typeText(text,text.getAttribute('aria-label'),true);
      }
    }),{threshold:0.12});
    main.querySelectorAll('.nr-number,.cs-chart,.nr-views-chart,.nr-query,.nr-network,.nr-studio').forEach(node=>{
      node.classList.add('nr-observed');
      observer.observe(node);
    });
  }
})();
