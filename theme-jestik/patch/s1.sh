set -e
test "$(sed -n 46p sections/cc-header.liquid | tr -d ' ')" = '<divclass="cc-page-widthcc-mega-inner">'
sed -n 92p sections/cc-header.liquid | grep -q '</div></div>'
cat > /tmp/mega.liquid <<'JKEOF'
              <div class="cc-page-width cc-mega-inner jk-mega-inner">
                <div class="cc-mega-tabs" data-cc-mega-tabs>
                  <div class="jk-mega-railwrap">
                    <p class="jk-mega-label">Shop by category</p>
                    <ul class="cc-mega-rail" role="list">
                      {%- assign mi = 0 -%}
                      {%- for block in section.blocks -%}
                        {%- if block.type == 'mega_column' -%}
                          <li><a class="cc-mega-railitem{% if mi == 0 %} is-active{% endif %}" href="{{ block.settings.url | default: '/collections/all' }}" data-i="{{ mi }}" {{ block.shopify_attributes }}>{{ block.settings.heading }} {% render 'cc-icon', name: 'chevron-right' %}</a></li>
                          {%- assign mi = mi | plus: 1 -%}
                        {%- endif -%}
                      {%- endfor -%}
                    </ul>
                    <a class="jk-mega-all" href="{{ section.settings.all_url | default: '/collections/all' }}">All products {% render 'cc-icon', name: 'arrow-right' %}</a>
                  </div>
                  <div class="cc-mega-panels">
                    {%- assign mi = 0 -%}
                    {%- for block in section.blocks -%}
                      {%- if block.type == 'mega_column' -%}
                        {%- liquid
                          assign cat = nil
                          if block.settings.url contains '/collections/'
                            assign chandle = block.settings.url | split: '/collections/' | last | split: '?' | first | split: '/' | first
                            assign cat = collections[chandle]
                          endif
                          assign featured = block.settings.featured_product
                          if featured == blank and cat
                            for p in cat.products limit: 8
                              if p.available and p.price > 0 and p.featured_image
                                assign featured = p
                                break
                              endif
                            endfor
                          endif
                        -%}
                        <div class="cc-mega-panel{% if mi == 0 %} is-active{% endif %}" data-i="{{ mi }}">
                          <div class="jk-mega-subs">
                            <div class="jk-mega-headrow">
                              <p class="jk-mega-label">{{ block.settings.heading }}</p>
                              <a class="cc-mega-head" href="{{ block.settings.url | default: '/collections/all' }}">Shop all {{ block.settings.heading | downcase }} {% render 'cc-icon', name: 'arrow-right' %}</a>
                            </div>
                            {%- assign lines = block.settings.links | newline_to_br | split: '<br />' -%}
                            <ul class="jk-mega-grid" role="list">
                              {%- for line in lines -%}
                                {%- assign parts = line | strip | split: '|' -%}
                                {%- if parts.size > 1 -%}
                                  {%- liquid
                                    assign lurl = parts[1] | strip
                                    assign limg = nil
                                    if lurl contains '/collections/'
                                      assign lh = lurl | split: '/collections/' | last | split: '?' | first | split: '/' | first
                                      assign lc = collections[lh]
                                      assign limg = lc.featured_image
                                      if limg == blank
                                        for p in lc.products limit: 4
                                          if p.featured_image
                                            assign limg = p.featured_image
                                            break
                                          endif
                                        endfor
                                      endif
                                    endif
                                  -%}
                                  <li><a class="jk-mega-tile" href="{{ lurl }}">
                                    <span class="jk-mega-thumb">{%- if limg -%}{{ limg | image_url: width: 160 | image_tag: loading: 'lazy', alt: '', width: 62, height: 62 }}{%- endif -%}</span>
                                    <span>{{ parts[0] | strip }}</span>
                                  </a></li>
                                {%- endif -%}
                              {%- endfor -%}
                            </ul>
                          </div>
                          <div class="jk-mega-feature">
                            {%- if featured -%}
                              <p class="jk-mega-label">Featured</p>
                              <a class="jk-mega-card" href="{{ featured.url }}">
                                {{ featured.featured_image | image_url: width: 480 | image_tag: loading: 'lazy', alt: featured.title }}
                                <span class="jk-mega-card-title">{{ featured.title }}</span>
                                <span class="jk-mega-card-price">{{ featured.price | money }}</span>
                                <span class="jk-mega-card-link">View product {% render 'cc-icon', name: 'arrow-right' %}</span>
                              </a>
                            {%- elsif section.settings.promo_heading != blank -%}
                              <a class="cc-mega-promo" href="{{ section.settings.promo_url | default: '/pages/quotation' }}">
                                {%- if section.settings.promo_image != blank -%}{{ section.settings.promo_image | image_url: width: 640 | image_tag: loading: 'lazy', alt: '' }}{%- endif -%}
                                <span class="cc-mega-promo-text">
                                  <span class="cc-kicker">{{ section.settings.promo_kicker }}</span>
                                  <strong>{{ section.settings.promo_heading }}</strong>
                                  <span>{{ section.settings.promo_text }}</span>
                                  <span class="cc-mega-promo-cta">{{ section.settings.promo_button }} {% render 'cc-icon', name: 'arrow-right' %}</span>
                                </span>
                              </a>
                            {%- endif -%}
                          </div>
                          {%- if cat -%}
                            <div class="jk-mega-quick">
                              <p class="jk-mega-label">By price</p>
                              <ul role="list">
                                <li><a href="{{ cat.url }}?filter.v.price.lte=100">Under $100</a></li>
                                <li><a href="{{ cat.url }}?filter.v.price.gte=100&filter.v.price.lte=300">$100 – $300</a></li>
                                <li><a href="{{ cat.url }}?filter.v.price.gte=300&filter.v.price.lte=600">$300 – $600</a></li>
                                <li><a href="{{ cat.url }}?filter.v.price.gte=600">$600+</a></li>
                              </ul>
                              {%- if cat.all_vendors.size > 0 -%}
                                <p class="jk-mega-label">By brand</p>
                                <ul role="list">
                                  {%- for vendor in cat.all_vendors limit: 6 -%}
                                    <li><a href="{{ cat.url }}?filter.p.vendor={{ vendor | url_encode }}">{{ vendor }}</a></li>
                                  {%- endfor -%}
                                </ul>
                              {%- endif -%}
                            </div>
                          {%- endif -%}
                        </div>
                        {%- assign mi = mi | plus: 1 -%}
                      {%- endif -%}
                    {%- endfor -%}
                  </div>
                </div>
              </div>
              <div class="cc-mega-foot"><div class="cc-page-width">
                <a href="{{ section.settings.all_url | default: '/collections/all' }}">Shop all products {% render 'cc-icon', name: 'arrow-right' %}</a>
                <a href="/pages/workspace-calculator">Workspace fit calculator</a>
                <a href="/pages/monitor-arm-finder">Monitor arm finder</a>
                <a href="/pages/volume-discounts">Volume discounts</a>
                <a href="/pages/quotation">{% render 'cc-icon', name: 'message' %} Get a quote</a>
                <span class="jk-mega-note">{% render 'cc-icon', name: 'truck' %} Free shipping in the contiguous US</span>
              </div></div>
JKEOF
head -n 45 sections/cc-header.liquid > /tmp/h.liquid
cat /tmp/mega.liquid >> /tmp/h.liquid
tail -n +93 sections/cc-header.liquid >> /tmp/h.liquid
cp /tmp/h.liquid sections/cc-header.liquid
sed -i 's#{ "type": "textarea", "id": "links", "label": "Links", "info": "One per line: Label | /collections/handle" }#{ "type": "textarea", "id": "links", "label": "Links", "info": "One per line: Label | /collections/handle. Each link shows a photo from its collection." },\n        { "type": "product", "id": "featured_product", "label": "Featured product", "info": "Leave empty to feature the first in-stock product of the heading link collection." }#' sections/cc-header.liquid
grep -c featured_product sections/cc-header.liquid
cat > assets/cc-color.css <<'JKEOF'
/* Jestik red/silver/black colour scheme - loaded after cc.css */
:root{--cc-fg: #1e1e20;--cc-primary: #c8102e;--cc-primary-hover: #a50d26;--cc-soft-fg: #414143;--cc-accent: #e8e8ea;--cc-success: #111214}
.cc-overlay{background:#1e1e204d}
.cc-hero-bleed .cc-hero-copy{color:#414143}
.cc-hero-cut .cc-hero-copy{color:#414143}
.cc-hero-cut-card{box-shadow:0 12px 30px #1e1e2014}
.cc-hero-split-media{box-shadow:0 24px 60px #19191b2e}
.cc-article-body{color:#2c2c2e}
:root{--cc-fg: #121214;--cc-primary: #c8102e;--cc-primary-hover: #a50d26;--cc-soft-fg: #303032;--cc-success: #c8102e;--cc-ink: #121214;--cc-ink-2: #18181a;--cc-ink-3: #1f1f21;--cc-ink-muted: #a2a2a4;--cc-mint: #c8102e}
.cc-dark-chrome .cc-header{color:#ececee}
.cc-dark-chrome .cc-desktop-nav{color:#dbdbdd}
.cc-desk-hero--plain{background:radial-gradient(1200px 600px at 85% 20%,#2c2c2e,#12121400 60%),radial-gradient(900px 500px at 70% 100%,#222224,#12121400 55%),var(--cc-ink)}
.cc-desk-hero-media:after{background:linear-gradient(90deg,#121214f5,#121214db 34%,#12121459 64%,#12121426)}
.cc-desk-hero .cc-kicker{color:#bcbcbe}
.cc-desk-hero h1{color:#f4f4f6}
.cc-desk-hero-copy{color:#c8c8ca}
.cc-desk-search:focus-within{box-shadow:0 0 0 3px #c8102e1f}
.cc-desk-alt{color:#bcbcbe}
@media(max-width:900px){.cc-desk-hero-media:after{background:linear-gradient(180deg,#121214cc,#121214eb 55%,#121214fa)}}
.cc-band.cc-tone--dark{color:#ececee}
.cc-band.cc-tone--dark .cc-section-heading h2{color:#f4f4f6}
.cc-tone--dark .cc-info-card{color:#ececee}
.cc-tone--dark .cc-info-card h3{color:#f4f4f6}
:root{--cc-ink: #141416;--cc-ink-2: #1c1c1e;--cc-ink-3: #28282a}
body.cc-skin .cc-desk-hero h1,body.cc-skin .cc-banner-hero h1,body.cc-skin .cc-tone--dark h2,body.cc-skin .cc-tone--dark h3{color:#f5f5f7}
.cc-header-search{color:#bebec0}
.cc-header-search input::placeholder{color:#98989a}
.cc-ticker{color:#ceced0}
.cc-ticker-tag{color:#e0263f}
.cc-banner-hero .cc-kicker{color:#b0b0b2}
.cc-banner-copy{color:#bebec0}
.cc-banner-link{color:#d9d9db}
.cc-banner-tag{background:#141416b8}
.cc-banner-tag .cc-mono-label{color:#b0b0b2}
.cc-tone--dark .cc-tabs-underline .cc-btn--filter[data-active=true]{border-bottom-color:#e0263f}
.cc-tone--dark .cc-card-title,.cc-tone--dark .cc-card-price{color:#f2f2f4}
.cc-tone--dark .cc-card-brand,.cc-tone--dark .cc-card-detail{color:#9b9b9d}
.cc-pill-checks li{background:#eeeef0;color:#3c3c3e}
@media(max-width:700px){.cc-tabbar{background:#1c1c1ef0}.cc-tabbar-item{color:#b0b0b2}}
.cc-accent{color:#e0263f}
.cc-announcement{background:#c8102e;color:#ebebed}
.cc-desk-hero .cc-kicker{color:#dedee0}
.cc-desk-hero .cc-kicker:before{background:#e0263f}
.cc-desk-hero-media:after{background:linear-gradient(90deg,#141416f0,#141416c7 32%,#1414164d 62%,#1414161a)}
.cc-quote-dialog::backdrop{background:#1414168c}
.cc-field input:focus,.cc-field textarea:focus{box-shadow:0 0 0 3px #c8102e1f}
.cc-mega{box-shadow:0 24px 50px #1414161f}
.cc-mega-promo-text{background:linear-gradient(180deg,#14141600 30%,#141416d9)}
.cc-mega-promo .cc-kicker{color:#d8d8da}
.cc-mega-promo-text>span:not(.cc-kicker):not(.cc-mega-promo-cta){color:#d9d9db}
.cc-fit-units,.cc-fit-tabs{background:#f1f1f3}
.cc-fit-figure{background:#f3f3f5}
.cc-fit-svg .f-floor{stroke:#cbcbcd}
.cc-fit-svg .f-mon{fill:#c8102e}
.cc-fit-svg .f-chair{fill:#353537}
.cc-fit-svg .f-body{fill:#e0263f}
.cc-fit-svg .f-limb{stroke:#e0263f}
.cc-fit-svg .f-leg2{stroke:#353537}
.cc-fit-svg .f-eye{stroke:#c8102e}
.cc-finder-step h2:before{background:#efeff1}
.cc-finder-step.is-done h2:before{background:#e0263f}
.cc-finder-result{background:#c8102e;color:#f5f5f7}
.cc-finder-result .cc-kicker{color:#f2b8c1}
.cc-finder-checks{color:#dcdcde}
.cc-finder-result .cc-btn{color:#c8102e}
.cc-finder-reset{color:#f2b8c1}
.cc-more-panel{box-shadow:0 18px 40px #18181a1f}
.cc-facet-opt:hover{background:#f3f3f5}
body.cc-skin .cc-fit-links a:hover{background:#f4f4f6}
body.cc-skin .cc-finder-result p{color:#dcdcde}
body.cc-skin .cc-finder-result .cc-kicker{color:#f2b8c1}
body.cc-skin .cc-finder-checks li{color:#ebebed}
body.cc-skin .cc-finder-checks li:before{background:#e0263f;color:#1c1c1e}
body.cc-skin .cc-finder-result .cc-fit-links a{color:#c8102e}
body.cc-skin .cc-finder-result .cc-fit-links a:first-child{background:#e0263f;border-color:#e0263f;color:#1c1c1e}
body.cc-skin .cc-finder-result .cc-fit-links a:hover{background:#efeff1}
body.cc-skin .cc-finder-reset{color:#f2b8c1}
/* header (dark bar, red accents) */
.cc-header-section .cc-header,.cc-header-section .cc-main-header{background:#0b0b0c!important;color:#fff!important}
.cc-header-section .cc-announcement{background:#c8102e!important;color:#fff!important}
.cc-main-header .cc-btn--nav:not(.cc-mega .cc-btn--nav,.cc-more-panel .cc-btn--nav),.cc-desktop-nav>a,.cc-main-header .cc-icon:not(.cc-mega .cc-icon,.cc-more-panel .cc-icon){color:#fff!important}
.cc-main-header .cc-btn--nav:not(.cc-mega .cc-btn--nav,.cc-more-panel .cc-btn--nav){background:transparent!important}
.cc-main-header .cc-btn--nav:hover:not(.cc-mega .cc-btn--nav),.cc-main-header .cc-btn--nav[aria-expanded=true]{background:#ffffff1a!important}
.cc-header-section .cc-header-cta{background:#c8102e!important;color:#fff!important}
.cc-header-section .cc-mega,.cc-header-section .cc-more-panel{color:var(--cc-fg)}
#cc-browse-menu,#cc-browse-menu a,#cc-browse-menu button,#cc-browse-menu .cc-icon{color:var(--cc-fg)!important}
.cc-desk-hero .cc-btn--block,.cc-btn--primary{background:#c8102e!important;color:#fff!important}
.cc-desk-hero .cc-btn--block:hover{background:#a50d26!important}
.cc-tabbar{background:#0b0b0cf0!important}
JKEOF
cat > assets/jk.css <<'JKEOF'
/* Jestik redesign: floating photo mega menu (header "Shop" dropdown) */
.cc-mega:not(.cc-more-panel){left:50%;right:auto;top:calc(100% + 8px);transform:translateX(-50%);width:min(1240px,calc(100vw - 32px));border:0;border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(10,10,12,.28)}
.cc-mega--brands .cc-page-width,.jk-mega-inner{width:auto;max-width:none}
.jk-mega-inner{display:block;padding:26px 28px}
.jk-mega-inner .cc-mega-tabs{display:grid;grid-template-columns:230px minmax(0,1fr);gap:0}
.jk-mega-railwrap{padding-right:22px;border-right:1px solid var(--cc-border)}
.jk-mega-label{font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--cc-muted);margin:4px 0 12px}
.jk-mega-inner .cc-mega-rail{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.jk-mega-inner .cc-mega-railitem{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-radius:10px;font-size:15px;color:var(--cc-fg)}
.jk-mega-inner .cc-mega-railitem .cc-icon{opacity:0;width:14px;height:14px}
.jk-mega-inner .cc-mega-railitem.is-active{background:var(--cc-secondary);font-weight:600}
.jk-mega-inner .cc-mega-railitem.is-active .cc-icon{opacity:1;color:var(--cc-primary)}
.jk-mega-all{display:flex;align-items:center;gap:6px;margin-top:12px;padding:12px 12px 0;border-top:1px solid var(--cc-border);color:var(--cc-primary);font-weight:600}
.jk-mega-inner .cc-mega-panel{display:none}
.jk-mega-inner .cc-mega-panel.is-active{display:grid;grid-template-columns:minmax(0,1fr) 230px 190px}
.jk-mega-inner .cc-mega-panel>div{padding:0 22px}
.jk-mega-inner .cc-mega-panel>div+div{border-left:1px solid var(--cc-border)}
.jk-mega-headrow{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.jk-mega-headrow .cc-mega-head{display:inline-flex;align-items:center;gap:6px;color:var(--cc-primary);font-size:14px;margin:0;white-space:nowrap}
.jk-mega-grid{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}
.jk-mega-tile{display:flex;align-items:center;gap:14px;padding:8px;border-radius:12px;font-size:15px;font-weight:500;color:var(--cc-fg)}
.jk-mega-tile:hover,.jk-mega-tile:focus-visible{background:var(--cc-secondary)}
.jk-mega-thumb{width:62px;height:62px;flex:none;border-radius:10px;background:var(--cc-secondary);display:grid;place-items:center;overflow:hidden}
.jk-mega-thumb img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}
.jk-mega-card{display:flex;flex-direction:column;background:var(--cc-secondary);border-radius:14px;padding:16px;color:var(--cc-fg)}
.jk-mega-card img{width:100%;height:auto;aspect-ratio:1;object-fit:contain;mix-blend-mode:multiply;margin-bottom:12px}
.jk-mega-card-title{font-weight:600;line-height:1.3;font-size:15px}
.jk-mega-card-price{margin-top:6px;font-weight:700}
.jk-mega-card-link{display:inline-flex;align-items:center;gap:6px;margin-top:14px;color:var(--cc-primary);font-weight:600;font-size:14px}
.jk-mega-feature .cc-mega-promo{min-height:300px}
.jk-mega-quick ul{list-style:none;margin:0 0 18px;padding:0}
.jk-mega-quick a{display:block;padding:5px 0;font-size:15px;color:var(--cc-fg)}
.jk-mega-quick a:hover,.jk-mega-tile:hover span:last-child{color:var(--cc-primary)}
.cc-mega-foot .cc-page-width{width:auto;max-width:none;padding-inline:28px;flex-wrap:wrap}
.cc-mega-foot a:first-child{margin-right:0}
.jk-mega-note{margin-left:auto;color:var(--cc-muted)}
@media (max-width:1180px){.jk-mega-inner .cc-mega-panel.is-active{grid-template-columns:minmax(0,1fr) 210px}.jk-mega-quick{display:none}}
JKEOF
grep -q "cc-color.css" layout/theme.liquid && echo already-linked
sed -i "s#^    {{ 'cc.css' | asset_url | stylesheet_tag }}#    {{ 'cc.css' | asset_url | stylesheet_tag }}\n    {{ 'cc-color.css' | asset_url | stylesheet_tag }}\n    {{ 'jk.css' | asset_url | stylesheet_tag }}#" layout/theme.liquid
grep -n "cc.css\|cc-color\|jk.css" layout/theme.liquid
sed '/^\/\*/,/\*\//d' sections/header-group.json > /tmp/j.json
jq empty /tmp/j.json
cp /tmp/j.json sections/header-group.json
sed '/^\/\*/,/\*\//d' sections/footer-group.json > /tmp/j.json
jq empty /tmp/j.json
cp /tmp/j.json sections/footer-group.json
sed '/^\/\*/,/\*\//d' config/settings_data.json > /tmp/j.json
jq empty /tmp/j.json
cp /tmp/j.json config/settings_data.json
jq '.sections.cc_header.settings.logo = "shopify://shop_images/jestik-logo-red-white.png"' sections/header-group.json > /tmp/a && cp /tmp/a sections/header-group.json
jq '.sections.cc_footer.settings.logo = "shopify://shop_images/jestik-logo-red-black.png"' sections/footer-group.json > /tmp/a && cp /tmp/a sections/footer-group.json
jq '.current.favicon = "shopify://shop_images/jestik-favicon-red.png"' config/settings_data.json > /tmp/a && cp /tmp/a config/settings_data.json
jq -r '.sections.cc_header.settings.logo' sections/header-group.json
jq -r '.sections.cc_footer.settings.logo' sections/footer-group.json
jq -r '.current.favicon' config/settings_data.json
sed -n '/{% schema %}/,/{% endschema %}/p' sections/cc-header.liquid | sed '1d;$d' | jq empty && echo schema-ok
rg -c '{%-? *if' sections/cc-header.liquid
rg -c '{%-? *endif' sections/cc-header.liquid
rg -c '{%-? *for ' sections/cc-header.liquid
rg -c '{%-? *endfor' sections/cc-header.liquid
