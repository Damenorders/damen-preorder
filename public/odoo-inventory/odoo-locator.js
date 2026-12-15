// Rack Locator app — self-registering custom element, ported from the original standalone HTML widget.
(function() {
  const CSS_TEXT = "\n  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600;700;800&display=swap');\n\n  * { box-sizing: border-box; }\n\n  #orl-root {\n    font-family: 'Inter', sans-serif;\n    color: #2B2B28;\n    background: #F3F1EC;\n    background-image: linear-gradient(#E4E1D8 1px, transparent 1px), linear-gradient(90deg, #E4E1D8 1px, transparent 1px);\n    background-size: 24px 24px;\n    min-height: 100vh;\n    padding: 28px 20px 60px;\n  }\n\n  #orl-root h1 {\n    font-family: 'Barlow Condensed', sans-serif;\n    font-weight: 700;\n    font-size: 30px;\n    letter-spacing: 0.5px;\n    text-transform: uppercase;\n    margin: 0;\n    color: #1E1E1C;\n  }\n\n  .orl-eyebrow {\n    font-family: 'JetBrains Mono', monospace;\n    font-size: 11px;\n    letter-spacing: 1.5px;\n    text-transform: uppercase;\n    color: #B33A2E;\n    font-weight: 600;\n    margin: 0 0 4px;\n  }\n\n  .orl-top {\n    display: flex;\n    justify-content: space-between;\n    align-items: flex-end;\n    flex-wrap: wrap;\n    gap: 16px;\n    margin-bottom: 22px;\n    max-width: 1180px;\n    margin-left: auto;\n    margin-right: auto;\n  }\n\n  .orl-navbtns { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }\n  .orl-backbtn {\n    display: inline-flex; align-items: center; gap: 6px;\n    font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 600;\n    color: #6B6A62; background: #FFF; border: 1px solid #DAD6C9; border-radius: 6px;\n    padding: 8px 14px; cursor: pointer;\n  }\n  .orl-backbtn:hover { border-color: #B33A2E; color: #B33A2E; }\n\n  .orl-viewtoggle {\n    display: flex;\n    background: #E8E5DC;\n    border-radius: 8px;\n    padding: 3px;\n    gap: 2px;\n  }\n  .orl-viewtoggle button {\n    border: none;\n    background: transparent;\n    padding: 8px 16px;\n    font-family: 'Inter', sans-serif;\n    font-size: 13px;\n    font-weight: 600;\n    color: #6B6A62;\n    border-radius: 6px;\n    cursor: pointer;\n  }\n  .orl-viewtoggle button.active {\n    background: #FFFFFF;\n    color: #1E1E1C;\n    box-shadow: 0 1px 2px rgba(0,0,0,0.08);\n  }\n\n  .orl-wrap { max-width: 1180px; margin: 0 auto; }\n\n  /* --- OVERVIEW / BLUEPRINT --- */\n  .orl-warehouse {\n    background: #FFFFFF; border: 1px solid #E4E1D8; border-radius: 12px;\n    padding: 30px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);\n  }\n  .orl-blueprintbody { width: 100%; }\n  .orl-blueprint-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }\n  .orl-blueprint-scroll .orl-blueprintbody { min-width: 720px; }\n  .orl-mainrow { display: flex; align-items: stretch; gap: 4px; width: 100%; }\n  .orl-pairgroup { display: flex; align-items: stretch; flex: 2 1 0; min-width: 0; gap: 4px; }\n  .orl-pairgroup.orl-thinpair { flex: 0 0 auto; }\n  .orl-rackblock.orl-thin { flex: 0 0 80px; }\n\n  .orl-rackrun { transition: filter 0.15s ease, transform 0.15s ease; }\n  .orl-rackrun:hover { filter: brightness(1.08) saturate(1.12); transform: translateY(-6px) scale(1.035); }\n  .orl-rackrun:active { transform: translateY(-2px) scale(1.015); transition: transform 0.05s ease; }\n\n  .orl-rackblock {\n    flex: 1 1 0; min-width: 0; min-height: 300px; cursor: pointer;\n    border: 3px solid #C0392B; border-radius: 10px;\n    background: linear-gradient(180deg, #FBFAF7 0%, #F3EFE6 100%);\n    padding: 14px 6px; text-align: center;\n    display: flex; flex-direction: column; align-items: center; justify-content: center;\n    transition: transform 0.08s ease, box-shadow 0.08s ease;\n  }\n  .orl-rackblock:hover { transform: translateY(-2px); box-shadow: 0 6px 14px -8px rgba(179,58,46,0.5); }\n  .orl-pairgroup .orl-rackblock:first-child { border-radius: 10px 0 0 10px; }\n  .orl-pairgroup .orl-rackblock:last-child { border-radius: 0 10px 10px 0; }\n  .orl-rackblock .orl-rackname {\n    font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 19px;\n    text-transform: uppercase; letter-spacing: 0.4px; color: #1E1E1C;\n  }\n  .orl-rackblock .orl-rackstat {\n    font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #8A877C; margin-top: 7px;\n  }\n  .orl-rackblock .orl-rackticks {\n    display: flex; gap: 3px; justify-content: center; margin-top: 10px; flex-wrap: wrap; max-width: 110px;\n  }\n  .orl-rackticks span { width: 6px; height: 11px; border-radius: 1px; background: #E4E1D8; }\n  .orl-rackticks span.on { background: #6B9E78; }\n\n  .orl-pairbrace {\n    width: 8px; align-self: stretch; flex-shrink: 0;\n    background:\n      repeating-linear-gradient(45deg, #C0392B 0 3px, transparent 3px 11px),\n      repeating-linear-gradient(-45deg, #C0392B 0 3px, transparent 3px 11px);\n    opacity: 0.55;\n  }\n  .orl-pairbrace-h {\n    height: 10px; flex-shrink: 0;\n    background:\n      repeating-linear-gradient(45deg, #C0392B 0 3px, transparent 3px 11px),\n      repeating-linear-gradient(-45deg, #C0392B 0 3px, transparent 3px 11px);\n    opacity: 0.55;\n  }\n\n  .orl-vaisle {\n    flex: 0.55 1 0; min-width: 0;\n    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;\n  }\n  .orl-vaisle-clickable { cursor: pointer; border-radius: 8px; transition: background 0.08s ease; }\n  .orl-vaisle-clickable:hover { background: #FBEAE7; }\n  .orl-vaisle-clickable:hover .orl-vaisleline { border-color: #C0392B; }\n  .orl-vaisle-clickable .orl-vaislelabel { color: #B33A2E; font-weight: 700; }\n  .orl-vaisleline { flex: 1; width: 0; border-left: 3px dashed #C7C2B2; }\n  .orl-vaislelabel {\n    writing-mode: vertical-rl;\n    font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600;\n    color: #A6A398; text-transform: uppercase; letter-spacing: 1.5px; white-space: nowrap;\n  }\n\n  .orl-capgroup { display: flex; flex-direction: column; gap: 10px; flex: 0.9 1 0; min-width: 0; }\n  .orl-rackblock-cap {\n    width: 100%; min-height: 72px; flex-direction: row; justify-content: space-between; align-items: center;\n    padding: 10px 18px; gap: 16px;\n  }\n  .orl-rackblock-cap .orl-rackstat { margin-top: 0; }\n  .orl-rackblock-cap .orl-rackticks { margin-top: 0; max-width: 130px; }\n\n  .orl-rackblock-small { min-height: 84px; padding: 10px 8px; flex: 0 0 auto; }\n  .orl-rackblock-short { min-height: 70px; }\n  .orl-rackblock-tall { min-height: 420px; }\n  .orl-emptycross {\n    border-radius: 8px; border: 2px dashed #C7C2B2;\n    background:\n      repeating-linear-gradient(45deg, #C0392B 0 2px, transparent 2px 16px),\n      repeating-linear-gradient(-45deg, #C0392B 0 2px, transparent 2px 16px);\n    opacity: 0.4;\n  }\n  .orl-rackblock-small .orl-rackticks { display: none; }\n\n  .orl-rackblock-corner .orl-rackname { font-size: 11px; white-space: normal; word-break: break-word; line-height: 1.15; text-align: center; }\n  .orl-rackblock-corner .orl-rackstat { font-size: 11px; font-weight: 700; white-space: nowrap; margin-top: 3px; line-height: 1.2; }\n  .orl-rackblock-corner .orl-rackticks { display: none; }\n  .orl-rackblock-fit .orl-rackticks { display: none; }\n  .orl-rackblock-fit .orl-rackname { white-space: normal; text-align: center; line-height: 1.1; }\n  .orl-rackblock-fit .orl-rackstat { white-space: nowrap; }\n\n  .orl-wall { flex: 0 0 14px; display: flex; align-items: stretch; justify-content: center; }\n  .orl-wallline {\n    width: 8px; align-self: stretch; border-radius: 2px;\n    background: repeating-linear-gradient(45deg, #3B3A35 0 4px, #55534C 4px 8px);\n  }\n\n  .orl-cornerwrap { display: flex; flex: 1 1 0; min-width: 0; align-items: stretch; }\n  .orl-cornerspacer { flex: 0.75 0 0; }\n\n  .orl-haisle { display: flex; align-items: center; gap: 16px; padding: 26px 0 22px; width: 100%; }\n  .orl-haisleline { flex: 1; height: 0; border-top: 3px dashed #C0392B; }\n  .orl-haiselabel {\n    font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600;\n    color: #B33A2E; text-transform: uppercase; letter-spacing: 1.5px; white-space: nowrap;\n  }\n  .orl-bottomrow { display: flex; width: 100%; }\n  .orl-bottomspacer { flex: 1.9 0 0; }\n  .orl-bottomtrailer { flex: 5.1 0 0; }\n  .orl-bottomrow .orl-rackblock-cap { flex: 2 1 0; min-width: 0; }\n\n  /* --- LOADING DOCK MARKERS --- */\n  .orl-dock {\n    flex: 0 0 140px; align-self: flex-end; height: 50%;\n    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;\n  }\n  .orl-dock-panel {\n    width: 100%; flex: 1; min-height: 34px; border-radius: 10px;\n    background: repeating-linear-gradient(45deg, #C0392B 0 3px, #FBFAF7 3px 14px);\n    border: 3px solid #C0392B;\n    box-shadow: 0 6px 14px -8px rgba(179,58,46,0.5);\n  }\n  .orl-docklabel {\n    font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 700;\n    letter-spacing: 0.5px; color: #6B6A62; text-transform: uppercase; white-space: nowrap;\n  }\n\n\n  /* row tabs */\n  .orl-rowtabs { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }\n  .orl-rowtab {\n    font-family: 'JetBrains Mono', monospace;\n    font-size: 13px;\n    font-weight: 600;\n    padding: 8px 14px;\n    border-radius: 6px;\n    background: #FFFFFF;\n    border: 1px solid #DAD6C9;\n    color: #55534C;\n    cursor: pointer;\n  }\n  .orl-rowtab.active { background: #B33A2E; border-color: #B33A2E; color: #FFF7F1; }\n\n  /* config bar */\n  .orl-config {\n    display: flex; align-items: center; gap: 18px; flex-wrap: wrap;\n    background: #FFFFFF; border: 1px solid #E4E1D8; border-radius: 10px;\n    padding: 12px 16px; margin-bottom: 18px; font-size: 13px;\n  }\n  .orl-config label { display: flex; align-items: center; gap: 8px; color: #6B6A62; font-weight: 500; }\n  .orl-config input[type=number] {\n    width: 60px; padding: 5px 8px; border: 1px solid #DAD6C9; border-radius: 5px;\n    font-family: 'JetBrains Mono', monospace; font-size: 13px;\n  }\n  .orl-config input[type=text] {\n    padding: 5px 8px; border: 1px solid #DAD6C9; border-radius: 5px; font-size: 13px; width: 150px;\n  }\n  .orl-config .orl-configspacer { flex: 1; }\n  .orl-configlabel { color: #A6A398; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }\n  .orl-configvalue { font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #3B3A35; font-weight: 600; }\n\n  /* --- RACK VISUAL --- */\n  .orl-rackscroll { display: flex; justify-content: safe center; padding-bottom: 14px; overflow-x: auto; -webkit-overflow-scrolling: touch; }\n  .orl-rack {\n    display: flex; flex-direction: column; width: max-content; flex: 0 0 auto; min-width: max-content;\n    background: linear-gradient(180deg, #FAF9F5 0%, #EFECE3 100%);\n    border-radius: 10px; padding: 16px 20px 8px;\n    box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 12px 24px -18px rgba(0,0,0,0.35);\n  }\n\n  .orl-level { display: flex; align-items: stretch; }\n  .orl-levelbadge {\n    width: 52px; flex-shrink: 0;\n    display: flex; align-items: center; justify-content: center;\n    font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 17px;\n    color: #8E2A20; white-space: nowrap;\n  }\n  .orl-shelfarea { flex: 0 0 auto; min-width: max-content; display: flex; flex-direction: column; }\n  .orl-shelfrow { display: flex; align-items: stretch; justify-content: flex-start; padding: 10px 0 8px; gap: 2px; }\n  .orl-beam { height: 8px; background: linear-gradient(180deg, #E08A2B 0%, #C46F1C 100%); border-radius: 2px; box-shadow: inset 0 -2px 0 rgba(0,0,0,0.15); }\n\n  .orl-upright {\n    width: 5px; flex: 0 0 5px; align-self: stretch; margin: 0 3px;\n    background: linear-gradient(90deg, #3A6FD3 0%, #2E5AB8 60%, #22458E 100%);\n    border-radius: 1px;\n  }\n\n  .orl-slot {\n    flex: 1 1 0; min-width: 34px; max-width: 92px; height: var(--slot-h, 64px);\n    border-radius: 4px; cursor: pointer; overflow: visible;\n    display: flex; align-items: flex-end; justify-content: center;\n    position: relative; transition: transform 0.08s ease;\n    border: 1.5px dashed #C7C2B2; background: #FBFAF7;\n  }\n  .orl-slot:hover { transform: translateY(-2px); }\n  .orl-slot[draggable=\"true\"] { cursor: grab; }\n  .orl-slot.orl-drop-ok { outline: 2px solid #6B9E78; outline-offset: 1px; }\n  .orl-slot.orl-drop-bad { outline: 2px solid #B33A2E; outline-offset: 1px; }\n  .orl-flash {\n    position: fixed; top: 22px; left: 50%; transform: translateX(-50%);\n    background: #B33A2E; color: #FFF7F1; font-family: 'Inter', sans-serif; font-weight: 600;\n    font-size: 13px; padding: 10px 18px; border-radius: 8px;\n    box-shadow: 0 10px 24px rgba(0,0,0,0.28); z-index: 100;\n  }\n  .orl-slot.filled {\n    border: 1.5px solid #6B9E78; background: #F1F7F0;\n  }\n\n  /* --- MULTI-DEPTH SLOTS (2 or 3 pallets stacked one behind the other) --- */\n  .orl-slot-depth { flex: 1 1 0; min-width: 34px; max-width: 92px; height: var(--slot-h, 64px); position: relative; }\n  .orl-depth-layer {\n    position: absolute; border-radius: 4px; cursor: pointer;\n    display: flex; align-items: flex-end; justify-content: center;\n    transition: transform 0.08s ease;\n    border: 1.5px dashed #C7C2B2; background: #FBFAF7;\n  }\n  .orl-depth-layer:hover { transform: translateY(-2px); }\n  .orl-depth-layer[draggable=\"true\"] { cursor: grab; }\n  .orl-depth-layer.filled { border: 1.5px solid #6B9E78; background: #F1F7F0; }\n  .orl-depth-layer.orl-drop-ok { outline: 2px solid #6B9E78; outline-offset: 1px; }\n  .orl-depth-layer.orl-drop-bad { outline: 2px solid #B33A2E; outline-offset: 1px; }\n  .orl-depthtag {\n    font-family: 'JetBrains Mono', monospace; font-size: 8px; font-weight: 700;\n    color: #A6A398; letter-spacing: 0.5px; position: relative; z-index: 1; margin-bottom: calc(var(--slot-h, 64px) * 0.3);\n  }\n  .orl-depth-layer.filled .orl-depthtag { color: #6B9E78; }\n  .orl-slot-empty {\n    flex: 1 1 0; min-width: 34px; max-width: 92px; height: var(--slot-h, 64px);\n  }\n  /* pallet look: wood-slat deck across the bottom of the whole slot, with dark\n     block-cutouts near the front to read as a pallet, not just a plain square */\n  .orl-slot::before, .orl-depth-layer::before {\n    content: \"\"; position: absolute; left: 8%; right: 8%; bottom: calc(var(--slot-h, 64px) * 0.09); height: calc(var(--slot-h, 64px) * 0.19);\n    border-radius: 2px;\n    background:\n      repeating-linear-gradient(90deg, #C7BFA8 0 3px, #DCD5C0 3px 9px),\n      linear-gradient(180deg, #E7DFC8 0%, #CFC5A9 100%);\n    background-blend-mode: overlay;\n    box-shadow: inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.12);\n  }\n  .orl-slot::after, .orl-depth-layer::after {\n    content: \"\"; position: absolute; left: 20%; width: 14%; bottom: calc(var(--slot-h, 64px) * 0.09); height: calc(var(--slot-h, 64px) * 0.19);\n    background: rgba(43,43,40,0.16); border-radius: 1px;\n    box-shadow: 46% 0 0 rgba(43,43,40,0.16);\n  }\n  .orl-slot.filled::before, .orl-depth-layer.filled::before {\n    background:\n      repeating-linear-gradient(90deg, #9FC7A7 0 3px, #B9DBBF 3px 9px),\n      linear-gradient(180deg, #C7E4CB 0%, #A7D2AF 100%);\n    background-blend-mode: overlay;\n  }\n  .orl-slot.filled::after, .orl-depth-layer.filled::after { background: rgba(45,90,55,0.22); box-shadow: 46% 0 0 rgba(45,90,55,0.22); }\n  .orl-slotcode {\n    font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 800;\n    color: #0D0D0C; white-space: nowrap; position: relative; z-index: 1; margin-bottom: calc(var(--slot-h, 64px) * 0.3);\n  }\n  .orl-slot.filled .orl-slotcode { color: #0D0D0C; }\n  .orl-itembadge {\n    position: absolute; top: -6px; left: 50%; transform: translateX(-50%);\n    background: #6B9E78; color: #F1F7F0;\n    font-family: 'JetBrains Mono', monospace; font-size: 9px; font-weight: 600;\n    border-radius: 8px; padding: 1px 5px; line-height: 1.3;\n  }\n\n  .orl-endpost {\n    width: 6px; flex: 0 0 6px; align-self: stretch; margin: 0 3px;\n    background: linear-gradient(90deg, #3A6FD3 0%, #22458E 100%);\n    border-radius: 2px;\n  }\n\n  .orl-floor {\n    height: 10px; margin-top: 6px;\n    background: linear-gradient(180deg, #D8D2C0 0%, #C4BDA6 100%);\n    border-radius: 3px;\n  }\n\n  /* --- TABLE VIEW --- */\n  .orl-tablebar { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; flex-wrap: wrap; }\n  .orl-search {\n    padding: 8px 12px; border: 1px solid #DAD6C9; border-radius: 6px; font-size: 13px;\n    width: 240px; background: #FFF;\n  }\n  .orl-tablesummary { font-size: 12px; color: #A6A398; }\n  .orl-btn {\n    padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 600;\n    border: 1px solid #DAD6C9; background: #FFF; color: #3B3A35; cursor: pointer;\n  }\n  .orl-btn:hover { border-color: #B33A2E; color: #B33A2E; }\n  .orl-btn.orl-danger:hover { border-color: #B33A2E; background: #FBEAF0; color: #99351A; }\n\n  .orl-table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; border-radius: 10px; }\n  table.orl-table { width: 100%; min-width: 660px; table-layout: fixed; border-collapse: collapse; background: #FFF; border-radius: 10px; overflow: hidden; border: 1px solid #E4E1D8; }\n  table.orl-table td, table.orl-table th { overflow: hidden; text-overflow: ellipsis; }\n  table.orl-table th {\n    text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;\n    color: #A6A398; font-weight: 600; padding: 10px 14px; background: #F7F5EF; border-bottom: 1px solid #E4E1D8;\n  }\n  table.orl-table td { padding: 8px 14px; font-size: 13px; border-bottom: 1px solid #EFEDE5; vertical-align: middle; }\n  table.orl-table td:nth-child(5), table.orl-table td:nth-child(6),\n  table.orl-table th:nth-child(5), table.orl-table th:nth-child(6) { padding-left: 6px; padding-right: 6px; }\n  table.orl-table tr:last-child td { border-bottom: none; }\n  table.orl-table tr:hover { background: #FBFAF6; }\n  .orl-code { font-family: 'JetBrains Mono', monospace; font-weight: 600; color: #8E2A20; font-size: 12.5px; }\n  table.orl-table input {\n    width: 100%; border: 1px solid transparent; padding: 5px 7px; border-radius: 5px; font-size: 13px; font-family: inherit;\n    background: transparent;\n  }\n  table.orl-table input:hover, table.orl-table input:focus { border-color: #DAD6C9; background: #FFF; outline: none; }\n  .orl-emptytag { color: #B7B3A5; font-style: italic; font-size: 12px; }\n\n  /* --- MODAL --- */\n  /* The overlay — not the modal — is the scroll container, and it is sized to\n     the VISUAL viewport (--orl-vvh), never to vh. With a phone keyboard open vh\n     still reports the full page height, so a modal capped at 90vh stayed taller\n     than the visible area with nothing able to scroll: the lower rows, their\n     catalog suggestions and the Save button all sat stranded behind the keyboard. */\n  .orl-overlay {\n    position: fixed; left: 0; width: 100%;\n    top: var(--orl-vvtop, 0px); height: var(--orl-vvh, 100%);\n    background: rgba(30,28,24,0.45);\n    display: flex; align-items: flex-start; justify-content: center; z-index: 50; padding: 20px;\n    overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;\n  }\n  .orl-modal {\n    background: #FFF; border-radius: 12px; padding: 24px; width: min(460px, 92vw);\n    margin: auto; /* centres it while it fits, and cannot clip once it overflows */\n    box-shadow: 0 20px 50px rgba(0,0,0,0.25);\n  }\n  .orl-modal h3 {\n    font-family: 'Barlow Condensed', sans-serif; font-size: 22px; font-weight: 700; margin: 0 0 2px;\n    text-transform: uppercase; letter-spacing: 0.5px;\n  }\n  .orl-modal .orl-code { font-size: 13px; }\n  .orl-itemcard {\n    border: 1px solid #E4E1D8; border-radius: 7px; padding: 10px; margin-top: 8px; position: relative;\n    background: #FCFBF8;\n  }\n  .orl-itemcard .orl-itemnum {\n    font-family: 'JetBrains Mono', monospace; font-size: 9.5px; font-weight: 600; color: #B7B3A5;\n    text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;\n    display: flex; align-items: center; gap: 6px;\n  }\n  .orl-itemmoveicon {\n    border: 1px solid #DAD6C9; background: #FFF; border-radius: 5px; width: 18px; height: 18px;\n    display: inline-flex; align-items: center; justify-content: center; cursor: pointer;\n    color: #6B6A62; font-size: 10px; line-height: 1; padding: 0;\n    font-family: 'Inter', sans-serif; text-transform: none; letter-spacing: normal;\n  }\n  .orl-itemmoveicon:hover, .orl-itemmoveicon.active { border-color: #B33A2E; color: #B33A2E; background: #FBEAE7; }\n  .orl-itemremove {\n    position: absolute; top: 8px; right: 8px; border: none; background: none; cursor: pointer;\n    color: #B7B3A5; font-size: 12px; font-weight: 600;\n  }\n  .orl-itemremove:hover { color: #B33A2E; }\n\n  /* Row actions (move / remove) share one narrow column, sized as real tap\n     targets — the old inline-styled ⇄ measured 17x23px on a phone. */\n  .orl-actcol { width: 62px; }\n  .orl-qtycol { width: 76px; }\n  .orl-rowbtn {\n    border: none; background: transparent; cursor: pointer; padding: 0;\n    width: 28px; height: 28px; border-radius: 6px; line-height: 1;\n    display: inline-flex; align-items: center; justify-content: center;\n    font-family: 'Inter', sans-serif; font-size: 15px; color: #A6A398;\n  }\n  .orl-rowbtn:hover { background: #FBEAE7; color: #B33A2E; }\n  .orl-rowbtn.active { color: #C0392B; }\n  .orl-notincat { font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 600; color: #B07A12; margin-top: 2px; }\n  @media (max-width: 760px) {\n    .orl-actcol { width: 96px; }\n    .orl-qtycol { width: 64px; }\n    .orl-rowbtn { width: 44px; height: 44px; font-size: 18px; }\n    /* iOS Safari zooms the page in on focus for any input under 16px and never\n       zooms back out. These fields carry their font-size inline, so !important\n       is the only way to raise the floor without rewriting every style attribute.\n       type=number (the 28px quantity) is already well over 16px and is excluded\n       so the rule cannot shrink it. */\n    .orl-modal input:not([type=number]), .orl-modal textarea, .orl-modal select,\n    .orl-search { font-size: 16px !important; }\n\n    /* Give the description its own full-width line. Sharing a row with the\n       quantity and two 44px buttons left it ~141px, which truncated longer\n       product names once the font floor went to 16px. The row becomes a card:\n       description across the top, quantity and actions beneath it. */\n    .orl-itemtable, .orl-itemtable tbody, .orl-itemtable tr, .orl-itemtable td { display: block; }\n    .orl-itemtable thead { display: none; }\n    .orl-itemtable tr.orl-itemrow {\n      display: grid; grid-template-columns: 72px 72px 1fr;\n      grid-template-areas: 'desc desc desc' 'box unit act';\n      align-items: center; gap: 8px;\n      border: 1px solid #1E1E1C; border-radius: 8px;\n      margin-top: 8px; padding: 10px;\n    }\n    .orl-itemrow > td { border: none !important; padding: 0 !important; width: auto !important; }\n    .orl-itemrow > td:first-child { grid-area: desc; }\n    .orl-itemrow > td.orl-boxcol { grid-area: box; }\n    .orl-itemrow > td.orl-unitcol { grid-area: unit; }\n    .orl-itemrow > td.orl-actcol { grid-area: act; justify-self: end; }\n    /* thead is hidden, so the quantity box needs its own label back. */\n    .orl-itemrow > td.orl-qtycol::before {\n      content: attr(data-label); display: block; text-align: center;\n      font-family: 'Inter', sans-serif; font-size: 10px; font-weight: 600;\n      letter-spacing: 0.5px; text-transform: uppercase; color: #A6A398; margin-bottom: 2px;\n    }\n  }\n  .orl-field { margin-top: 6px; }\n  .orl-fieldrow { display: flex; gap: 6px; margin-top: 6px; align-items: flex-end; }\n  .orl-fieldrow .orl-field { margin-top: 0; }\n  .orl-fieldrow .orl-field:first-child { flex: 0 0 55%; min-width: 0; }\n  .orl-qtyfield { flex: 1; }\n  .orl-qtyfield label {\n    display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px;\n    font-weight: 600; color: #A6A398; margin-bottom: 4px; text-align: center;\n  }\n  .orl-qtyfield input { text-align: center; font-weight: 700; }\n  .orl-field label { display: none; }\n  .orl-field input, .orl-field textarea, .orl-field select {\n    width: 100%; border: 1px solid #DAD6C9; border-radius: 6px; padding: 6px 9px; font-size: 13px; font-family: inherit;\n  }\n  .orl-field textarea { resize: none; min-height: 28px; overflow: hidden; line-height: 1.35; }\n  .orl-addbtn {\n    margin-top: 12px; width: 100%; padding: 9px; border-radius: 7px; border: 1px dashed #B7B3A5;\n    background: transparent; color: #6B6A62; font-size: 13px; font-weight: 600; cursor: pointer;\n  }\n  .orl-addbtn:hover { border-color: #B33A2E; color: #B33A2E; }\n  .orl-modalbtns { display: flex; gap: 8px; margin-top: 22px; }\n  .orl-modalbtns .orl-btn { flex: 1; }\n  .orl-btn.orl-primary { background: #B33A2E; border-color: #B33A2E; color: #FFF7F1; }\n  .orl-btn.orl-primary:hover { background: #8E2A20; border-color: #8E2A20; color: #FFF7F1; }\n\n  .orl-movesection { margin-top: 22px; border-top: 1px solid #E4E1D8; padding-top: 16px; }\n  .orl-movetoggle {\n    width: 100%; background: #FBFAF7; border: 1.5px dashed #C7C2B2; border-radius: 8px;\n    color: #3B3A35; font-size: 14px; font-weight: 600; cursor: pointer;\n    padding: 12px 14px; display: flex; align-items: center; gap: 8px;\n  }\n  .orl-movetoggle:hover { color: #B33A2E; border-color: #B33A2E; background: #FBEAE7; }\n  .orl-movegrid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }\n  .orl-movefield label {\n    display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;\n    font-weight: 600; color: #A6A398; margin-bottom: 6px;\n  }\n  .orl-movefield select, .orl-movefield input {\n    width: 100%; border: 1.5px solid #E3B400; border-radius: 7px; padding: 10px 11px;\n    font-size: 15px; font-family: inherit; background: #FFF3B0; font-weight: 600; color: #3B3A35;\n  }\n  .orl-movefield select:focus, .orl-movefield input:focus { outline: none; border-color: #B33A2E; }\n  @media (max-width: 420px) {\n    .orl-movegrid { grid-template-columns: 1fr; }\n  }\n\n  .orl-loading { padding: 40px; text-align: center; color: #A6A398; font-size: 14px; }\n\n  /* --- DASHBOARD --- */\n  .orl-whgrid { display: flex; gap: 18px; flex-wrap: wrap; }\n  .orl-whcard {\n    background: #FFFFFF; border: 1px solid #E4E1D8; border-radius: 12px;\n    padding: 22px 24px; min-width: 220px; flex: 1 1 220px; max-width: 320px;\n    cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.05);\n    transition: transform 0.08s ease, box-shadow 0.08s ease;\n  }\n  .orl-whcard:hover { transform: translateY(-2px); box-shadow: 0 10px 20px -12px rgba(179,58,46,0.4); border-color: #C0392B; }\n  .orl-whname {\n    font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 22px;\n    text-transform: uppercase; letter-spacing: 0.5px; color: #1E1E1C; margin-bottom: 10px;\n  }\n  .orl-whstat { font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #6B6A62; margin-top: 4px; }\n  .orl-whracks { font-size: 11px; color: #A6A398; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 10px; }\n\n  .orl-legend { display: flex; gap: 18px; margin-top: 14px; font-size: 12px; color: #6B6A62; flex-wrap: wrap; }\n  .orl-legend span { display: inline-flex; align-items: center; gap: 6px; }\n  .orl-legenddot { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }\n\n  /* --- MOBILE / NARROW SCREEN ADJUSTMENTS --- */\n  @media (max-width: 640px) {\n    #orl-root { padding: 16px 12px 40px; }\n    #orl-root h1 { font-size: 22px; }\n    .orl-warehouse { padding: 16px 14px; }\n    .orl-modal { padding: 18px; }\n    .orl-top { gap: 12px; margin-bottom: 16px; }\n    .orl-backbtn { padding: 8px 12px; font-size: 12.5px; }\n    .orl-viewtoggle button { padding: 8px 12px; font-size: 12.5px; }\n    .orl-rackblock { min-height: 220px; }\n    .orl-rackblock-short { min-height: 60px; }\n    .orl-fieldrow { flex-direction: column; align-items: stretch; }\n    .orl-fieldrow .orl-field:first-child { flex: none; }\n    .orl-qtyfield { flex: none; }\n    .orl-itemmoveicon { width: 26px; height: 26px; font-size: 12px; }\n    .orl-itemremove { width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; }\n    .orl-config { gap: 12px; padding: 10px 12px; }\n    .orl-tablebar { gap: 8px; }\n    .orl-rowtabs { gap: 6px; margin-bottom: 14px; }\n    .orl-rowtab { padding: 7px 11px; font-size: 12.5px; }\n  }\n\n\n  /* --- MOBILE --- */\n  @media (max-width: 760px) {\n    #orl-root { padding: 14px 12px 28px; }\n    .orl-top { margin-bottom: 16px; gap: 10px; align-items: flex-start; }\n    .orl-top h1 { font-size: 26px; }\n    .orl-navbtns { flex-wrap: wrap; gap: 8px; }\n    .orl-backbtn, .orl-btn { font-size: 12px; padding: 7px 10px; }\n\n    .orl-warehouse { padding: 12px; border-radius: 10px; }\n    .orl-blueprint-scroll .orl-blueprintbody { min-width: 1000px; }\n    .orl-floorshift { transform: translateX(32px); }\n    .orl-rackname { font-size: 14px; }\n    .orl-rackstat { font-size: 10px; }\n    .orl-rackblock { padding: 10px 4px; min-height: 220px; }\n    .orl-rackblock-tall { min-height: 300px; }\n    .orl-rackblock.orl-thin { flex: 0 0 62px; }\n    .orl-levelbadge { width: 40px; font-size: 14px; }\n    .orl-slot, .orl-slot-empty, .orl-slot-depth { min-width: 30px; max-width: 68px; }\n    .orl-slotcode { font-size: 9px; }\n\n    .orl-whgrid { gap: 12px; }\n    .orl-whcard { min-width: 0; max-width: none; flex: 1 1 100%; padding: 16px 18px; }\n\n    .orl-tablebar { gap: 8px; }\n    .orl-search { width: 100%; }\n    table.orl-table { min-width: 560px; }\n    table.orl-table td, table.orl-table th { font-size: 11px; padding: 7px 6px; }\n\n    .orl-modal { padding: 18px 16px; width: min(460px, 94vw); } .orl-overlay { padding: 10px 12px 24px; }\n    .orl-modal h3 { font-size: 24px; }\n    .orl-movegrid { grid-template-columns: 1fr 1fr; }\n  }\n\n  /* the site map is percentage-positioned: keep its 16/9 proportions and pan instead\n     of squeezing labels into unreadable slivers on narrow screens */\n  .orl-sitemap-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }\n  .orl-sitemap-scroll .orl-sitemap { min-width: 620px; }\n";

  // ---- Dark theme ----------------------------------------------------------
  // The app's own theme switch sets <html data-theme="dark">. This file's
  // colours are literal hex values, so each one in CSS text and in rendered
  // style="" attributes is wrapped as var(--orl-dk-<role>-<HEX>, #hex). With
  // no variable defined (the light theme) the literal applies exactly as
  // before; under data-theme="dark" a generated stylesheet defines a dark
  // counterpart. Roles: t = text colour, l = borders/shadows, b = fills.
  const DK_PREFIX = '--orl-dk-';
  const DK_SEEN = new Map();  // variable name -> dark colour
  const DK_KEEP = new Set();  // colours that stay as they are in the dark theme
  let dkSheet = null;
  function dkTone(hex, role) {
    let h = hex.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const Y = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let l = (max + min) / 2, s = 0, hue = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hue /= 6;
    }
    if (role === 't') {
      if (Y >= 0.18) return null;            // already light (text on a coloured fill)
      l = 0.93 - l * 0.6;
    } else if (role === 'l') {
      if (Y > 0.3) l = 0.14 + (1 - l) * 0.6; // light rule lines → dim lines
      else if (Y < 0.05) l = 1 - l * 1.1;    // near-black outlines → light outlines
      else return null;
    } else {
      if (Y > 0.3) l = 0.07 + (1 - l) * 0.45; // light surfaces/tints → dark tints
      else if (Y < 0.05) l = 0.2 + l * 0.5;   // near-black fills → raised dark grey
      else return null;                        // solid colours (buttons, chips) stay
    }
    l = Math.min(1, Math.max(0, l));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const ch = (t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      const v = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
      return Math.round(v * 255).toString(16).padStart(2, '0');
    };
    if (s === 0) return '#' + Math.round(l * 255).toString(16).padStart(2, '0').repeat(3);
    return '#' + ch(hue + 1 / 3) + ch(hue) + ch(hue - 1 / 3);
  }
  function dkRole(prop) {
    prop = prop.toLowerCase();
    if (prop === 'color' || prop === 'caret-color' || prop === '-webkit-text-fill-color') return 't';
    if (prop.indexOf('border') === 0 || prop.indexOf('outline') === 0 || prop === 'box-shadow' || prop === 'stroke') return 'l';
    return 'b';
  }
  function dkSync() {
    if (!dkSheet || !dkSheet.isConnected) {
      dkSheet = document.getElementById('orl-dk-palette');
      if (!dkSheet) {
        dkSheet = document.createElement('style');
        dkSheet.id = 'orl-dk-palette';
        document.head.appendChild(dkSheet);
      }
    }
    let vars = '';
    DK_SEEN.forEach((v, k) => { vars += k + ':' + v + ';'; });
    // SVG presentation attributes can't hold var(); restyle the few the map uses.
    dkSheet.textContent = ':root[data-theme="dark"]{' + vars + '}' +
      ':root[data-theme="dark"] [fill="#F6F2E9"]{fill:#26241f}' +
      ':root[data-theme="dark"] [fill="#FFF3B0"]{fill:#4a3f05}' +
      ':root[data-theme="dark"] [stroke="#1E3A6B"]{stroke:#9fb4e0}';
  }
  function dkCss(css) {
    let added = false;
    const out = String(css).replace(/([a-zA-Z-]+)(\s*:)([^;{}]*)/g, (m, prop, colon, value) => {
      const role = dkRole(prop);
      if (value.indexOf('#') < 0 && (role !== 't' || value.indexOf('rgb') < 0)) return m;
      const wrap = (key, literal, solidHex, alpha) => {
        const name = DK_PREFIX + role + '-' + key;
        if (DK_KEEP.has(name)) return literal;
        if (!DK_SEEN.has(name)) {
          let dark = dkTone(solidHex, role);
          if (!dark) { DK_KEEP.add(name); return literal; }
          if (alpha != null) {
            dark = 'rgba(' + parseInt(dark.slice(1, 3), 16) + ',' + parseInt(dark.slice(3, 5), 16) + ',' +
              parseInt(dark.slice(5, 7), 16) + ',' + alpha + ')';
          }
          DK_SEEN.set(name, dark);
          added = true;
        }
        return 'var(' + name + ',' + literal + ')';
      };
      let v = value.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (hex, digits) => wrap(digits.toUpperCase(), hex, hex));
      // Text colours given as rgb()/rgba() (e.g. bay numbers) get the same treatment.
      if (role === 't') {
        v = v.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/g, (lit, r, g, b, a) => {
          const hex = '#' + [r, g, b].map((n) => Math.min(255, +n).toString(16).padStart(2, '0')).join('');
          return wrap('rgb-' + r + '-' + g + '-' + b + (a != null ? '-' + a.replace('.', '_') : ''), lit, hex, a);
        });
      }
      return prop + colon + v;
    });
    if (added) dkSync();
    return out;
  }
  function dkHtml(html) {
    return String(html).replace(/style="([^"]*)"/g, (m, css) => 'style="' + dkCss(css) + '"');
  }
  function dkVal(prop, value) {
    return dkCss(prop + ':' + value).slice(prop.length + 1);
  }

  // Persistence bridge: inside the Damen app the host provides window.ODOO_STORAGE; a standalone
  // browser session falls back to localStorage so the site still saves.
  const STORE = (window.ODOO_STORAGE && typeof window.ODOO_STORAGE.get === 'function') ? window.ODOO_STORAGE : {
    async get(k) { const v = localStorage.getItem('orl:' + k); return v == null ? null : { value: v }; },
    async set(k, v) { try { localStorage.setItem('orl:' + k, v); } catch (e) {} },
    // Standalone fallback: patch just the one location inside the localStorage blob.
    async writeLocation(p) {
      try {
        const prefix = p.unit === 'dry' ? '' : p.unit + '-';
        const key = 'orl:' + prefix + (p.scope === 'floor' ? 'floor-data' : 'rack-data');
        let blob = {};
        try { blob = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { blob = {}; }
        const has = p.items && p.items.length;
        if (p.scope === 'floor') {
          if (has) blob[p.floorId] = p.items; else delete blob[p.floorId];
        } else {
          blob[p.rackId] = blob[p.rackId] || {};
          if (has) blob[p.rackId][p.slotCode] = p.items; else delete blob[p.rackId][p.slotCode];
        }
        localStorage.setItem(key, JSON.stringify(blob));
      } catch (e) {}
      return { ok: true };
    },
    async writeMove(target, source) {
      await this.writeLocation(target);
      return this.writeLocation(source);
    },
    async clearUnit(unit) {
      const prefix = unit === 'dry' ? '' : unit + '-';
      try { localStorage.removeItem('orl:' + prefix + 'rack-data'); localStorage.removeItem('orl:' + prefix + 'floor-data'); } catch (e) {}
      return { ok: true };
    }
  };

  function initRackLocator(hostEl) {

  const root = hostEl.querySelector('#orl-root');
  const MAX_ITEMS = 70;
  const LEVEL_ORDER = ['F', 'E', 'D', 'C', 'B', 'A']; // top to bottom display order when present

  // Some racks store more than one pallet per column position, one behind the other.
  // Maps rackId -> depth count (2 = front/rear, 3 = front/middle/rear). Absent = single-depth.
  const RACK_DEPTH = { 14: 2, 30: 2, 33: 2, 101: 2, 102: 2, 104: 2, 105: 2, 106: 2 }; // Dry #14, Freezer #30/#33 and New Freezer #101/#102/#104/#105/#106 are double-deep (front/rear)
  function rackDepthOf(rackId) { return RACK_DEPTH[rackId] || 1; }
  function isDepthLevel(rackId, level) { return rackDepthOf(rackId) > 1; }
  // The suffix letters used for a rack's depth positions, front-to-back: e.g. ['a','b'] or ['a','b','c'].
  function depthSuffixes(rackId) {
    const d = rackDepthOf(rackId);
    return d === 3 ? ['a', 'b', 'c'] : d === 2 ? ['a', 'b'] : [''];
  }
  // Human label for a depth suffix given the rack's total depth — e.g. on a 3-deep rack,
  // 'b' is "Middle"; on a 2-deep rack, 'b' is "Rear".
  function depthTagFor(rackId, suffix) {
    const d = rackDepthOf(rackId);
    if (!suffix) return '';
    if (suffix === 'a') return 'Front';
    if (d === 3) return suffix === 'b' ? 'Middle' : 'Rear';
    return 'Rear';
  }
  // Diagonal cascade positioning for a depth layer: k=0 is frontmost (bottom-right),
  // k=depth-1 is rearmost (top-left). Explicit tables for depth 2 and 3.
  function depthLayerInset(k, depth) {
    const TABLE = {
      2: [
        { top: '26%', left: '20%', bottom: '0',   right: '0' },   // k=0 front
        { top: '0',   left: '0',   bottom: '26%', right: '20%' }  // k=1 rear
      ],
      3: [
        { top: '52%', left: '34%', bottom: '0',   right: '0' },   // k=0 front
        { top: '26%', left: '17%', bottom: '26%', right: '17%' }, // k=1 middle
        { top: '0',   left: '0',   bottom: '52%', right: '34%' }  // k=2 rear
      ]
    };
    return (TABLE[depth] && TABLE[depth][k]) || TABLE[2][k] || TABLE[2][0];
  }

  // The real warehouse plan (from the floor sketch), read left to right:
  // Rack #16 caps the top of [Rack #17 | Floor 3 aisle]
  // Rack #14 caps the bottom of [Rack15+13 back-to-back | Floor 2 aisle | Rack12+11 back-to-back]
  // then Floor 1 aisle, then Rack #10 standalone, then Rack #5 (corner rack) standalone.
  const DRY_RACK_IDS = [17, 16, 15, 13, 12, 11, 10, 5, 14];

  // Ground-truth location list from Locations.xlsx — every slot that physically exists.
  // A location NOT in this list is not rendered at all (no rack, aisle, or column has it).
  const DRY_VALID_LOCATIONS = [
    '5-A-1','5-A-2','5-A-3','5-A-4','5-B-1','5-B-2','5-B-3','5-B-4','10-A-1','10-A-2','10-A-5','10-A-6',
    '10-A-7','10-A-8','10-A-9','10-A-10','10-A-11','10-A-12','10-A-13','10-A-14','10-A-15','10-A-16','10-A-17','10-A-18',
    '10-A-19','10-A-20','10-A-21','10-A-22','10-A-23','10-A-24','10-A-25','10-A-26','10-B-1','10-B-2','10-B-5','10-B-6',
    '10-B-7','10-B-8','10-B-9','10-B-10','10-B-11','10-B-12','10-B-13','10-B-14','10-B-15','10-B-16','10-B-17','10-B-18',
    '10-B-19','10-B-20','10-B-21','10-B-22','10-B-23','10-B-24','10-B-25','10-B-26','10-C-1','10-C-2','10-C-3','10-C-4',
    '10-C-5','10-C-6','10-C-7','10-C-8','10-C-9','10-C-10','10-C-11','10-C-12','10-C-13','10-C-14','10-C-15','10-C-16',
    '10-C-17','10-C-18','10-C-19','10-C-20','10-C-21','10-C-22','10-C-23','10-C-24','10-C-25','10-C-26','11-A-1','11-A-2',
    '11-A-3','11-A-4','11-A-5','11-A-6','11-A-7','11-A-8','11-A-9','11-A-10','11-A-11','11-A-12','11-A-13','11-A-14',
    '11-A-15','11-A-16','11-A-17','11-A-18','11-A-19','11-A-20','11-A-21','11-A-22','11-B-1','11-B-2','11-B-3','11-B-4',
    '11-B-5','11-B-6','11-B-7','11-B-8','11-B-9','11-B-10','11-B-11','11-B-12','11-B-13','11-B-14','11-B-15','11-B-16',
    '11-B-17','11-B-18','11-B-19','11-B-20','11-B-21','11-B-22','11-C-1','11-C-2','11-C-3','11-C-4','11-C-5','11-C-6',
    '11-C-7','11-C-8','11-C-9','11-C-10','11-C-11','11-C-12','11-C-13','11-C-14','11-C-15','11-C-16','11-C-17','11-C-18',
    '11-C-19','11-C-20','11-C-21','11-C-22','12-A-1','12-A-2','12-A-5','12-A-6','12-A-7','12-A-8','12-A-9','12-A-10',
    '12-A-11','12-A-12','12-A-13','12-A-14','12-A-15','12-A-16','12-A-17','12-A-18','12-A-19','12-A-20','12-B-1','12-B-2',
    '12-B-5','12-B-6','12-B-7','12-B-8','12-B-9','12-B-10','12-B-11','12-B-12','12-B-13','12-B-14','12-B-15','12-B-16',
    '12-B-17','12-B-18','12-B-19','12-B-20','12-C-1','12-C-2','12-C-3','12-C-4','12-C-5','12-C-6','12-C-7','12-C-8',
    '12-C-9','12-C-10','12-C-11','12-C-12','12-C-13','12-C-14','12-C-15','12-C-16','12-C-17','12-C-18','12-C-19','12-C-20',
    // Rack #12 (user, 2026-12-15): no level D — bays 4-10 (positions 7-20) are A-C.
    // Rack #13 (user, 2026-12-15): nine bays of 2 pallets, left to right, levels A-C only.
    '13-A-1','13-A-2',
    '13-A-3','13-A-4','13-A-5','13-A-6','13-A-7','13-A-8','13-A-9','13-A-10','13-A-11','13-A-12','13-A-13','13-A-14',
    '13-A-15','13-A-16','13-A-17','13-A-18','13-B-1','13-B-2','13-B-3','13-B-4','13-B-5','13-B-6','13-B-7','13-B-8',
    '13-B-9','13-B-10','13-B-11','13-B-12','13-B-13','13-B-14','13-B-15','13-B-16','13-B-17','13-B-18','13-C-1','13-C-2',
    '13-C-3','13-C-4','13-C-5','13-C-6','13-C-7','13-C-8','13-C-9','13-C-10','13-C-11','13-C-12','13-C-13','13-C-14',
    '13-C-15','13-C-16','13-C-17','13-C-18',
    // Rack #14 (user, 2026-12-15): three bays of 2 pallets, left to right, double-deep
    // (a = front, b = rear): bay 1 (1-2) level A only; bays 2-3 (3-6) levels A-B.
    '14-A-1a','14-A-1b','14-A-2a','14-A-2b','14-A-3a','14-A-3b','14-A-4a','14-A-4b',
    '14-A-5a','14-A-5b','14-A-6a','14-A-6b',
    '14-B-3a','14-B-3b','14-B-4a','14-B-4b','14-B-5a','14-B-5b','14-B-6a','14-B-6b',
    // Rack #15 (user, 2026-12-15), nine bays of 2 pallets drawn right to left:
    // bays 1-2 (1-4) levels A-D; bays 3-8 (5-16) A-E; bay 9 (17-18) A-F.
    '15-A-1','15-A-2','15-A-3','15-A-4','15-A-5','15-A-6','15-A-7','15-A-8','15-A-9','15-A-10','15-A-11','15-A-12','15-A-13','15-A-14','15-A-15','15-A-16','15-A-17','15-A-18',
    '15-B-1','15-B-2','15-B-3','15-B-4','15-B-5','15-B-6','15-B-7','15-B-8','15-B-9','15-B-10','15-B-11','15-B-12','15-B-13','15-B-14','15-B-15','15-B-16','15-B-17','15-B-18',
    '15-C-1','15-C-2','15-C-3','15-C-4','15-C-5','15-C-6','15-C-7','15-C-8','15-C-9','15-C-10','15-C-11','15-C-12','15-C-13','15-C-14','15-C-15','15-C-16','15-C-17','15-C-18',
    '15-D-1','15-D-2','15-D-3','15-D-4','15-D-5','15-D-6','15-D-7','15-D-8','15-D-9','15-D-10','15-D-11','15-D-12','15-D-13','15-D-14','15-D-15','15-D-16','15-D-17','15-D-18',
    '15-E-5','15-E-6','15-E-7','15-E-8','15-E-9','15-E-10','15-E-11','15-E-12','15-E-13','15-E-14','15-E-15','15-E-16','15-E-17','15-E-18',
    '15-F-17','15-F-18',
    // Rack #16 (user, 2026-12-15): one bay, levels A-E, 2 pallets each.
    '16-A-1','16-A-2','16-B-1','16-B-2','16-C-1','16-C-2','16-D-1','16-D-2','16-E-1','16-E-2',
    // Rack #17 (user, 2026-12-15), nine bays left to right — see COLUMN_GROUPS[17]:
    // bay 1 (1-2) level C only; bay 2 (3-4) A-D; bays 3-6 (5-12) A-E; bay 7 (13) A-E;
    // bay 8 (14-16) level C only; bay 9 (17-19) A-E.
    '17-A-3','17-A-4','17-A-5','17-A-6','17-A-7','17-A-8','17-A-9','17-A-10','17-A-11','17-A-12','17-A-13',
    '17-A-17','17-A-18','17-A-19',
    '17-B-3','17-B-4','17-B-5','17-B-6','17-B-7','17-B-8','17-B-9','17-B-10','17-B-11','17-B-12','17-B-13',
    '17-B-17','17-B-18','17-B-19',
    '17-C-1','17-C-2','17-C-3','17-C-4','17-C-5','17-C-6','17-C-7','17-C-8','17-C-9','17-C-10','17-C-11','17-C-12',
    '17-C-13','17-C-14','17-C-15','17-C-16','17-C-17','17-C-18','17-C-19',
    '17-D-3','17-D-4','17-D-5','17-D-6','17-D-7','17-D-8','17-D-9','17-D-10','17-D-11','17-D-12','17-D-13',
    '17-D-17','17-D-18','17-D-19',
    '17-E-5','17-E-6','17-E-7','17-E-8','17-E-9','17-E-10','17-E-11','17-E-12','17-E-13',
    '17-E-17','17-E-18','17-E-19'
  ];

  // Freezer floor plan, from the hand-drawn sketch: Rack #33 alone, Floor 3 aisle,
  // Rack #32+31 back-to-back, Floor 2 aisle, Rack #30 alone, and a Returns/Floor 1 area.
  // Confirmed real layout: racks 30, 31, 32, and 33 each run positions 1-20, levels A-C,
  // 2 pallets per column (post).
  const FREEZER_RACK_IDS = [33, 32, 31, 30];
  // Rack #30: only columns 5, 6, 19, and 20 go up to level C — every other column on
  // Rack #30 only has levels A and B.
  const RACK30_C_POSITIONS = new Set([5, 6, 19, 20]);
  const FREEZER_VALID_LOCATIONS = (function() {
    const out = [];
    FREEZER_RACK_IDS.forEach(id => {
      ['A', 'B', 'C'].forEach(level => {
        for (let p = 1; p <= 20; p++) {
          if (id === 30 && level === 'C' && !RACK30_C_POSITIONS.has(p)) continue;
          if (isDepthLevel(id, level)) depthSuffixes(id).forEach(s => out.push(id + '-' + level + '-' + p + s));
          else out.push(id + '-' + level + '-' + p);
        }
      });
    });
    return out;
  })();

  // Fridge 40 real layout: Rack #40 is positions 1-10 on level A, double-depth (front/
  // rear: a/b). Rack #41 is only positions 1-2 on level A, triple-depth (a/b/c).
  // Rack #42 is positions 1-10 on level A, double-depth (front/rear: a/b).
  const FRIDGE_DEPTH_SPECS = { 40: 10, 41: 2, 42: 10 };
  // Racks 40 and 42 have 2 levels (A, B); Rack 41 has 3 levels (A, B, C).
  const FRIDGE_LEVEL_SPECS = { 40: ['A', 'B'], 41: ['A', 'B', 'C'], 42: ['A', 'B'] };

  // Build per-rack layout: which levels exist anywhere in the rack (top-to-bottom display
  // order), the highest column number, and a fast lookup set of "LEVEL-pos" slots that exist.
  function buildLayout(rackIds, validLocations) {
    const layout = {};
    rackIds.forEach(id => { layout[id] = { levels: new Set(), maxPos: 0, exists: new Set() }; });
    validLocations.forEach(code => {
      const [rack, level, pos] = code.split('-');
      const l = layout[rack];
      if (!l) return;
      l.levels.add(level);
      l.maxPos = Math.max(l.maxPos, parseInt(pos, 10));
      l.exists.add(level + '-' + pos);
    });
    Object.values(layout).forEach(l => { l.levelsOrder = LEVEL_ORDER.filter(x => l.levels.has(x)); });
    return layout;
  }
  const DRY_LAYOUT = buildLayout(DRY_RACK_IDS, DRY_VALID_LOCATIONS);
  const FREEZER_LAYOUT = buildLayout(FREEZER_RACK_IDS, FREEZER_VALID_LOCATIONS);

  // Fridge 40 floor plan, from the hand-drawn sketch: Floor #2 sits top-left next to
  // Rack #41 (wide, top-right). Rack #41 and Rack #40 share a physical frame (the X mark),
  // with Rack #41 on top and Rack #40 directly below it. Rack #42 sits bottom-left next to
  // the Floor 1 aisle, aligned under Floor #2.
  const FRIDGE_RACK_IDS = [42, 41, 40];
  const FRIDGE_VALID_LOCATIONS = (function() {
    const out = [];
    FRIDGE_RACK_IDS.forEach(id => {
      const maxPos = FRIDGE_DEPTH_SPECS[id] || 10;
      const levels = FRIDGE_LEVEL_SPECS[id] || ['A'];
      levels.forEach(level => {
        for (let p = 1; p <= maxPos; p++) {
          depthSuffixes(id).forEach(s => out.push(id + '-' + level + '-' + p + s));
        }
      });
    });
    return out;
  })();
  const FRIDGE_LAYOUT = buildLayout(FRIDGE_RACK_IDS, FRIDGE_VALID_LOCATIONS);

  // Fridge 50: same sizing/shape rules as Fridge 40, new rack numbers. Rack #51 (short,
  // wide) has 4 positions, 3 levels. Racks #52/#50 (tall) have 10 positions, 2 levels —
  // except Rack #52 also has a level C at positions 1 and 2 only.
  const FRIDGE50_DEPTH_SPECS = { 50: 10, 51: 4, 52: 10 };
  const FRIDGE50_LEVEL_SPECS = { 50: ['A', 'B'], 51: ['A', 'B', 'C'], 52: ['A', 'B', 'C'] };
  // Rack #52: level C exists only at positions 1 and 2 — every other column is A/B only.
  const RACK52_C_POSITIONS = new Set([1, 2]);
  const FRIDGE50_RACK_IDS = [52, 51, 50];
  const FRIDGE50_VALID_LOCATIONS = (function() {
    const out = [];
    FRIDGE50_RACK_IDS.forEach(id => {
      const maxPos = FRIDGE50_DEPTH_SPECS[id] || 10;
      const levels = FRIDGE50_LEVEL_SPECS[id] || ['A'];
      levels.forEach(level => {
        for (let p = 1; p <= maxPos; p++) {
          if (id === 52 && level === 'C' && !RACK52_C_POSITIONS.has(p)) continue;
          depthSuffixes(id).forEach(s => out.push(id + '-' + level + '-' + p + s));
        }
      });
    });
    return out;
  })();
  const FRIDGE50_LAYOUT = buildLayout(FRIDGE50_RACK_IDS, FRIDGE50_VALID_LOCATIONS);

  // Fridge 60: same sizing/shape rules as Fridge 40. Rack #61 (short, wide) mirrors Rack
  // #41's spec (2 positions, 3 levels). Racks #60/#62/#63 (tall/long) mirror Rack #42/#40's
  // spec (10 positions, 2 levels).
  const FRIDGE60_DEPTH_SPECS = { 60: 9, 61: 3, 62: 14, 63: 12 };
  const FRIDGE60_LEVEL_SPECS = { 60: ['A', 'B', 'C'], 61: ['A', 'B'], 62: ['A', 'B', 'C', 'D'], 63: ['A', 'B'] };
  // Rack #60: only positions 7 and 8 go up to level C — every other column is A/B only.
  const RACK60_C_POSITIONS = new Set([7, 8, 9]);
  // Rack #62: level C runs the full length; level D only has positions 13, 14 and 11;
  // level B is missing positions 3 and 4.
  const RACK62_D_POSITIONS = new Set([13, 14, 11]);
  const RACK62_B_MISSING = new Set([3, 4]);
  // Racks whose posts don't sit at a uniform pallets-per-column interval: explicit
  // position groups, one array per column (between uprights). Rack #60's 7/8 column
  // holds a third pallet (9).
  const COLUMN_GROUPS = {
    // Rack #17: bays of 2, 2, 2, 2, 2, 2, 1, 3, 3 pallets, left to right.
    17: [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11, 12], [13], [14, 15, 16], [17, 18, 19]],
    // Rack #51 reads right-to-left: positions shown 4, 3, 2, 1.
    51: [[4, 3], [2, 1]],
    60: [[1, 2], [3, 4], [5, 6], [7, 8, 9]],
    // New Freezer #101: a 2-pallet bay at the aisle end, then five 3-pallet bays.
    // #102: the same, one 3-pallet bay shorter.
    101: [[1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17]],
    102: [[1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14]],
    // New Freezer #103/#104: the same 2-pallet aisle bay, then three 3-pallet bays.
    103: [[1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]],
    104: [[1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11]],
    // New Freezer #105: the 2-pallet aisle bay, then four 2-pallet bays.
    105: [[1, 2], [3, 4], [5, 6], [7, 8], [9, 10]],
    // New Freezer #106: a 1-pallet bay at the aisle end, three 2-pallet bays, and a
    // 1-pallet floor bay at the back-wall end.
    106: [[1], [2, 3], [4, 5], [6, 7], [8]],
    // New Freezer #107: a 1-pallet bay at the aisle end, then three 2-pallet bays.
    107: [[1], [2, 3], [4, 5], [6, 7]],
    // New Freezer #108: four 2-pallet bays, then a 1-pallet floor bay at the back-wall end.
    108: [[1, 2], [3, 4], [5, 6], [7, 8], [9]]
  };
  const FRIDGE60_RACK_IDS = [62, 60, 61, 63];
  const FRIDGE60_VALID_LOCATIONS = (function() {
    const out = [];
    FRIDGE60_RACK_IDS.forEach(id => {
      const maxPos = FRIDGE60_DEPTH_SPECS[id] || 10;
      const levels = FRIDGE60_LEVEL_SPECS[id] || ['A'];
      levels.forEach(level => {
        for (let p = 1; p <= maxPos; p++) {
          if (id === 60 && level === 'C' && !RACK60_C_POSITIONS.has(p)) continue;
          if (id === 62 && level === 'D' && !RACK62_D_POSITIONS.has(p)) continue;
          if (id === 62 && level === 'B' && RACK62_B_MISSING.has(p)) continue;
          depthSuffixes(id).forEach(s => out.push(id + '-' + level + '-' + p + s));
        }
      });
    });
    return out;
  })();
  const FRIDGE60_LAYOUT = buildLayout(FRIDGE60_RACK_IDS, FRIDGE60_VALID_LOCATIONS);

  // New Freezer: racks #101 to #108 along the back wall. Position 1 is at the aisle
  // end. On #101-#105 positions 1-2 sit over a walkway: only the top level exists there.
  // #101: positions 1-17, level B on all, level A from 3; two pallets deep.
  // #102: the same, positions 1-14.
  // #103/#104: positions 1-11, level C on all, levels A and B from 3; #104 two deep.
  // #105: positions 1-10 (2 per bay), level C on all, levels A and B from 3; two deep.
  // #106: positions 1-7 on levels A-C, then position 8 at the back-wall end is one
  // floor pallet with no beams (level A only); two deep.
  // #107: positions 1-7 on levels A-C; one pallet deep.
  // #108: positions 1-8 on levels A-C, then position 9 at the back-wall end is one
  // floor pallet with no beams (level A only); one pallet deep.
  const overWalkway = top => (level, p) => p > 2 || level === top;
  const NEWFREEZER_SPECS = {
    101: { maxPos: 17, levels: ['A', 'B'], has: overWalkway('B') },
    102: { maxPos: 14, levels: ['A', 'B'], has: overWalkway('B') },
    103: { maxPos: 11, levels: ['A', 'B', 'C'], has: overWalkway('C') },
    104: { maxPos: 11, levels: ['A', 'B', 'C'], has: overWalkway('C') },
    105: { maxPos: 10, levels: ['A', 'B', 'C'], has: overWalkway('C') },
    106: { maxPos: 8, levels: ['A', 'B', 'C'], has: (level, p) => p < 8 || level === 'A' },
    107: { maxPos: 7, levels: ['A', 'B', 'C'], has: () => true },
    108: { maxPos: 9, levels: ['A', 'B', 'C'], has: (level, p) => p < 9 || level === 'A' }
  };
  const NEWFREEZER_RACK_IDS = [101, 102, 103, 104, 105, 106, 107, 108];
  const NEWFREEZER_VALID_LOCATIONS = (function() {
    const out = [];
    NEWFREEZER_RACK_IDS.forEach(id => {
      const spec = NEWFREEZER_SPECS[id];
      spec.levels.forEach(level => {
        for (let p = 1; p <= spec.maxPos; p++) {
          if (!spec.has(level, p)) continue;
          depthSuffixes(id).forEach(s => out.push(id + '-' + level + '-' + p + s));
        }
      });
    });
    return out;
  })();
  const NEWFREEZER_LAYOUT = buildLayout(NEWFREEZER_RACK_IDS, NEWFREEZER_VALID_LOCATIONS);
  // Racks drawn in the top view with position 1 at the far end of the run (the aisle).
  const RUN_REVERSED = new Set([101, 102, 103, 104, 105, 106, 107, 108]);

  const WAREHOUSES = {
    dry: {
      id: 'dry', name: 'Dry Products',
      rackIds: DRY_RACK_IDS, layout: DRY_LAYOUT,
      floorIds: [1, 2, 3], floorLabel: id => 'Floor ' + id,
      storagePrefix: '' // unprefixed keys — keeps existing saved Dry Products data working
    },
    freezer: {
      id: 'freezer', name: 'Freezer',
      rackIds: FREEZER_RACK_IDS, layout: FREEZER_LAYOUT,
      floorIds: ['returns', 'floor1', 'floor2', 'floor3'],
      floorLabel: id => ({ returns: 'Returns', floor1: 'Floor 1', floor2: 'Floor 2', floor3: 'Floor 3' }[id] || id),
      storagePrefix: 'freezer-'
    },
    fridge40: {
      id: 'fridge40', name: 'Fridge 40',
      rackIds: FRIDGE_RACK_IDS, layout: FRIDGE_LAYOUT,
      floorIds: ['floor2', 'floor1'],
      floorLabel: id => ({ floor2: 'Floor #2', floor1: 'Floor 1' }[id] || id),
      storagePrefix: 'fridge40-'
    },
    fridge50: {
      id: 'fridge50', name: 'Fridge 50',
      rackIds: FRIDGE50_RACK_IDS, layout: FRIDGE50_LAYOUT,
      floorIds: ['floor3', 'floor2', 'floor1'],
      floorLabel: id => ({ floor3: 'Floor 3', floor2: 'Floor 2', floor1: 'Floor 1' }[id] || id),
      storagePrefix: 'fridge50-'
    },
    fridge60: {
      id: 'fridge60', name: 'Fridge 60',
      rackIds: FRIDGE60_RACK_IDS, layout: FRIDGE60_LAYOUT,
      floorIds: ['floor2', 'floor1'],
      floorLabel: id => ({ floor2: 'Floor 2', floor1: 'Floor 1' }[id] || id),
      storagePrefix: 'fridge60-'
    },
    // The Meat Fridge and Fish Fridge are each ONE location: no racks or
    // pallets, a single list (stored as floor area FRIDGE_SPOT) that holds any
    // number of products. Not drawn on the map — they open from the two
    // buttons under it.
    meatfridge: {
      id: 'meatfridge', name: 'Meat Fridge', fridge: true,
      weightField: 'weightKg', weightLabel: 'KG', // the Meat Fridge also counts kilograms
      rackIds: [], layout: {},
      floorIds: ['main'], floorLabel: () => 'Meat Fridge',
      storagePrefix: 'meatfridge-'
    },
    fishfridge: {
      id: 'fishfridge', name: 'Fish Fridge', fridge: true,
      weightField: 'weightLbs', weightLabel: 'LBS', // the Fish Fridge also counts pounds
      rackIds: [], layout: {},
      floorIds: ['main'], floorLabel: () => 'Fish Fridge',
      storagePrefix: 'fishfridge-'
    },
    // Racked like the five above, but not drawn on the site map — it opens from
    // the third button under it, next to the two fridges. No floor areas.
    newfreezer: {
      id: 'newfreezer', name: 'New Freezer',
      rackIds: NEWFREEZER_RACK_IDS, layout: NEWFREEZER_LAYOUT,
      floorIds: [], floorLabel: id => id,
      storagePrefix: 'newfreezer-'
    }
  };
  const FRIDGE_SPOT = 'main';
  // Places that pick a rack location only list the warehouses that have racks.
  function rackWarehouses() { return Object.values(WAREHOUSES).filter(w => !w.fridge); }
  // How many product lines an editor may hold: a pallet stops at MAX_ITEMS, a fridge never does.
  function itemLimit() { return CURRENT_WH && CURRENT_WH.fridge ? Infinity : MAX_ITEMS; }

  // Mutable "current warehouse" pointers — reassigned by switchWarehouse() below.
  // Rest of the code below reads these as if they were the only warehouse, same as before.
  let CURRENT_WH = WAREHOUSES.dry;
  let RACK_IDS = CURRENT_WH.rackIds;
  let RACK_LAYOUT = CURRENT_WH.layout;
  let FLOOR_IDS = CURRENT_WH.floorIds;

  function slotExists(rackId, level, pos) {
    const layout = RACK_LAYOUT[rackId];
    return !!layout && layout.exists.has(level + '-' + pos);
  }

  let state = {
    warehouseId: null, // null while on the dashboard
    rows: [],
    data: {},
    screen: 'map', // map | dashboard | overview | rack | table
    activeRowId: null,
    search: '',
    editing: null, // {rowId, level, pos, items, showMove, moveTarget:{whId,rowId,level,pos}}
    floorData: {}, // {floorId: [{sku,description}], ...}
    floorEditing: null, // {floorId, items}
    flash: null, // transient message shown after an invalid drag-drop
    findQuery: '',
    findView: 'table', // 'table' (spreadsheet of all items + locations) | 'list' (cards)
    placing: null, // {sku, description} picked from the catalog, waiting to be dropped on a slot
    catalogQuery: '',
    catalogFilter: 'all', // all | located | unlocated
    ready: false
  };
  let flashTimer = null;
  // Live refresh (multi-user): periodically pull the shared inventory so people
  // see each other's changes without reloading. Strictly read-only — it never
  // saves or deletes — and it defers whenever it could disrupt the user or read
  // mid-save (open editor, typing, placing, dragging, or a save in flight).
  const LIVE_REFRESH_MS = 12000;
  let liveTimer = null;
  let refreshing = false;   // guards against overlapping refresh cycles
  let pendingSaves = 0;     // >0 while a targeted write is in flight
  let isDragging = false;   // true between dragstart and dragend
  const whCache = {}; // { dry: {rows,data,floorData}, freezer: {rows,data,floorData} }

  /* ---------------- ITEM CATALOG (inventory database) ---------------- */
  // window.ODOO_CATALOG is the uploaded Odoo list: {c: SKU, d: description, s: '', x: 1 when the SKU
  // is no longer in the list}. Dropped SKUs are only looked up (so a pallet already holding one
  // still opens and saves); they are never suggested, listed or matched by description.
  const CATALOG_ALL = Array.isArray(window.ODOO_CATALOG) ? window.ODOO_CATALOG : [];
  const CATALOG = CATALOG_ALL.filter(it => !it.x);
  const CATALOG_BY_CODE = {};
  const CATALOG_BY_DESC = {};
  CATALOG_ALL.forEach(it => { CATALOG_BY_CODE[it.c.toUpperCase()] = it; });
  CATALOG.forEach(it => {
    // A description shared by two codes is ambiguous: typing it must not
    // silently pick one of them, so it resolves to nothing and the user picks
    // the right code from the suggestion list instead.
    const dk = it.d.toUpperCase();
    CATALOG_BY_DESC[dk] = dk in CATALOG_BY_DESC ? null : it;
  });
  function catalogByCode(code) { return CATALOG_BY_CODE[String(code || '').trim().toUpperCase()] || null; }
  function catalogByDesc(desc) { return CATALOG_BY_DESC[String(desc || '').trim().toUpperCase()] || null; }
  function descIsAmbiguous(desc) {
    const dk = String(desc || '').trim().toUpperCase();
    return dk in CATALOG_BY_DESC && CATALOG_BY_DESC[dk] === null;
  }

  // Search text folded the same way on both sides: case, accents and
  // punctuation ignored, and digits split from letters, so "22cm", "22 CM" and
  // "22-cm" all read the same.
  function normText(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  const CATALOG_SEARCH = CATALOG.map(it => {
    const c = normText(it.c), d = normText(it.d);
    return { it, c, d, hay: ' ' + c + ' ' + d };
  });

  /* ---------------- CATALOG AUTOCOMPLETE (phone-friendly dropdown) ----------------
     Native <datalist> dropdowns barely work on phones, so any input marked with
     class="orl-cat-input" (data-editor="rack"|"floor", data-index="i") gets its own
     floating suggestion list. Typing a code OR description filters the catalog and
     tapping a match fills in both fields on the matching item. */
  let acEl = null, acInput = null, acMatches = [], acActive = -1, acQuery = '';

  // Every word typed must appear somewhere in the code or description, in any
  // order — "rice 22" finds "TS - SQUARE RICE PAPER 22CM". The old test needed
  // the typed text as one unbroken run, so a second word in a different order
  // emptied the list and it vanished mid-typing. Ranked: whole query at the
  // start of the code/description, then every word starting a word, then the rest.
  function catalogMatches(q, limit) {
    const qn = normText(q);
    if (!qn) return [];
    limit = limit || 50;
    const words = qn.split(' ');
    const ranks = [[], [], []];
    for (const e of CATALOG_SEARCH) {
      if (!words.every(w => e.hay.indexOf(w) >= 0)) continue;
      if (e.c.startsWith(qn) || e.d.startsWith(qn)) ranks[0].push(e.it);
      else if (words.every(w => e.hay.indexOf(' ' + w) >= 0)) ranks[1].push(e.it);
      else ranks[2].push(e.it);
      if (ranks[0].length >= limit) break;
    }
    return ranks[0].concat(ranks[1], ranks[2]).slice(0, limit);
  }

  function acHide() {
    if (acEl) acEl.style.display = 'none';
    // Pull the in-flow list out of the table so it leaves no gap when closed.
    // The list itself stays inside its holder row. Pulling it out of the row
    // when the row was already detached (closing a list that never opened —
    // field focused but still empty) left the row empty for good, and from
    // then on the dropdown never appeared again until the page was reloaded.
    if (acHostRow && acHostRow.parentElement) acHostRow.parentElement.removeChild(acHostRow);
    if (acEl && acEl.parentElement && (!acHostRow || acEl.parentElement !== acHostRow.firstChild)) {
      acEl.parentElement.removeChild(acEl);
    }
    acInput = null; acMatches = []; acActive = -1; acQuery = '';
  }
  const AC_MARGIN = 8;   // keep the field this clear of the visible top/bottom edge

  // The visible box: with a phone keyboard open window.innerHeight still reports
  // the full page height, so the visual viewport is the only thing that knows
  // what is actually on screen. `top`/`bottom` here are the edges of the visible
  // area in the *same* coordinate space as getBoundingClientRect(), so we can
  // compare a field's rect against them directly.
  function acViewport() {
    const vv = window.visualViewport;
    const w = vv ? vv.width : window.innerWidth;
    const h = vv ? vv.height : window.innerHeight;
    const x = vv ? vv.offsetLeft : 0;
    const y = vv ? vv.offsetTop : 0;
    return { w, h, x, y, left: x, right: x + w, top: y, bottom: y + h };
  }

  // Find the scrollable ancestor (the modal body) so we can bring the field into
  // view by hand rather than relying on scrollIntoView, which yanks it to the top.
  function acScrollParent(el) {
    let n = el && el.parentElement;
    while (n && n !== document.body) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return n;
      n = n.parentElement;
    }
    return null;
  }

  // The suggestion list is rendered IN FLOW as a spacer row directly under the
  // row being edited — NOT as a floating overlay. In-flow content cannot overlap
  // the field, so the list can never cover what is being typed no matter how the
  // phone keyboard scrolls the modal around (the failure floating positioning
  // kept hitting on iOS).
  let acHostRow = null;
  function acMount() {
    if (!acEl || !acInput) return;
    const row = acInput.closest && acInput.closest('tr');
    if (row && row.parentElement) {
      if (!acHostRow) {
        acHostRow = document.createElement('tr');
        acHostRow.className = 'orl-ac-row';
        const td = document.createElement('td');
        td.style.cssText = 'padding:0; border:none;';
        td.appendChild(acEl);
        acHostRow.appendChild(td);
      }
      if (acEl.parentElement !== acHostRow.firstChild) acHostRow.firstChild.appendChild(acEl);
      acHostRow.firstChild.colSpan = row.children.length || 3;
      if (acHostRow.previousElementSibling !== row || !acHostRow.parentElement) {
        row.parentElement.insertBefore(acHostRow, row.nextSibling);
      }
    } else {
      // Non-table fallback: drop it straight after the input.
      const host = acInput.parentElement;
      if (host && acInput.nextSibling !== acEl) host.insertBefore(acEl, acInput.nextSibling);
    }
  }

  // Keep the focused field — and the list now sitting under it — clear of the
  // keyboard: if the field has drifted out of a comfortable band near the top of
  // the visible area, scroll the modal just enough to bring it back. Only fires
  // when actually needed, so it never fights the user scrolling the list.
  function acEnsureVisible() {
    if (!acInput || !acInput.isConnected) return;
    const v = acViewport();
    const r = acInput.getBoundingClientRect();
    // Measure the LIST, do not assume a fixed gap below the field. The list is
    // mounted after the whole item row, so on the mobile card layout it starts a
    // card-height below the input — a fixed "is there 159px under the field?"
    // test passed while most of the list was still under the keyboard.
    const listOpen = !!(acEl && acEl.isConnected && acEl.style.display !== 'none');
    const lr = listOpen ? acEl.getBoundingClientRect() : null;
    if (r.top >= v.top + AC_MARGIN && lr && lr.bottom <= v.bottom) return;
    if (r.top >= v.top + AC_MARGIN && !lr &&
        (v.bottom - r.bottom) >= Math.min(220, Math.round(v.h * 0.35))) return;
    // Bring the field to a comfortable band near the top so the list below it is
    // fully on screen; scroll by hand so the browser doesn't yank it to the edge.
    const band = v.top + Math.max(AC_MARGIN, Math.round(v.h * 0.12));
    const delta = Math.round(r.top - band);
    if (!delta) return;
    const sc = acScrollParent(acInput);
    if (sc) sc.scrollTop += delta; else window.scrollBy(0, delta);
  }

  // Cap the list at the space left between its top edge and the keyboard. A
  // 44vh cap is measured against the full screen, so with the keyboard up the
  // last options sat behind it where no amount of list scrolling could reach.
  function acFit() {
    if (!acEl || !acEl.isConnected || acEl.style.display === 'none') return;
    const v = acViewport();
    const top = acEl.getBoundingClientRect().top;
    const cap = window.innerWidth <= 760 ? Math.round(window.innerHeight * 0.44) : 320;
    const avail = Math.floor(v.bottom - top - AC_MARGIN);
    acEl.style.maxHeight = Math.max(150, Math.min(cap, avail)) + 'px';
  }

  function acShow() {
    if (!acEl || !acInput) return;
    // Empty field: hide the box but keep it mounted and the field focused.
    // Ripping the row out on every empty↔match flip churns the DOM under the
    // focused input, which drops the on-screen keyboard on mobile.
    if (!acQuery) { acEl.style.display = 'none'; return; }
    // Text but no match: say so instead of vanishing, so the list only ever
    // goes away when a product is picked or the field is left.
    acEl.innerHTML = dkHtml(acMatches.length
      ? acMatches.map((it, i) =>
          '<div class="orl-ac-opt' + (i === acActive ? ' active' : '') + '" data-i="' + i + '">' +
            '<span class="orl-ac-desc">' + esc(it.d) + '</span>' +
            '<span class="orl-ac-code">' + esc(it.c) + '</span>' +
          '</div>').join('')
      : '<div class="orl-ac-empty">No catalog product matches “' + esc(acQuery) + '”</div>');
    acMount();
    acEl.style.display = 'block';
    if (acActive >= 0) {
      const active = acEl.querySelector('.orl-ac-opt.active');
      if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
    } else {
      acEl.scrollTop = 0;
    }
    acEnsureVisible();
    acFit();
  }
  function acChoose(i) {
    const it = acMatches[i];
    if (!it || !acInput) { acHide(); return; }
    const editor = acInput.getAttribute('data-editor');
    const idx = parseInt(acInput.getAttribute('data-index'), 10);
    const list = editor === 'floor'
      ? (state.floorEditing && state.floorEditing.items)
      : (state.editing && state.editing.items);
    acHide();
    if (list && list[idx]) {
      list[idx].sku = it.c; list[idx].description = it.d;
      patchItemRow(editor, idx, list[idx]);
      // Next thing to do after picking a product is count it.
      focusQty(editor, idx);
    } else {
      render();
    }
  }
  function isCatInput(t) { return t && t.classList && t.classList.contains('orl-cat-input'); }

  // Keep --orl-vvh / --orl-vvtop in step with the VISUAL viewport so a fixed
  // overlay covers exactly what is on screen. With a phone keyboard open the
  // layout viewport (and so vh / 100%) still reports the full page height,
  // which is what left the bottom of the pallet editor behind the keyboard.
  function syncViewportVars() {
    const vv = window.visualViewport;
    const h = (vv && vv.height) || window.innerHeight || 0;
    // A hidden/background tab can report 0 for a frame. Writing that through
    // would collapse the overlay to nothing, so keep the last good value.
    if (!h) return;
    const el = document.documentElement;
    el.style.setProperty('--orl-vvh', h + 'px');
    el.style.setProperty('--orl-vvtop', (vv ? vv.offsetTop : 0) + 'px');
  }
  function setupViewportVars() {
    if (window.__orlVvSetup) return;
    window.__orlVvSetup = true;
    syncViewportVars();
    window.addEventListener('resize', syncViewportVars);
    window.addEventListener('orientationchange', syncViewportVars);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewportVars);
      window.visualViewport.addEventListener('scroll', syncViewportVars);
    }
  }

  function setupCatalogAutocomplete() {
    if (window.__orlAcSetup) return;
    window.__orlAcSetup = true;

    if (!document.getElementById('orl-ac-styles')) {
      const st = document.createElement('style');
      st.id = 'orl-ac-styles';
      st.textContent =
        ".orl-cat-input { scroll-margin-top: 16px; scroll-margin-bottom: 16px; }" +
        ".orl-ac-row td { padding: 0 !important; border: none !important; }" +
        ".orl-ac { position: static; width: 100%; max-height: 320px; overflow-y: auto;" +
        " background: #FFF; border: 1px solid #C7C2B2; border-radius: 10px; margin: 6px 0 2px;" +
        " box-shadow: 0 8px 22px rgba(0,0,0,0.16); -webkit-overflow-scrolling: touch;" +
        " overscroll-behavior: contain; touch-action: pan-y; padding: 4px; }" +
        ".orl-ac-opt { display: flex; flex-direction: column; gap: 2px; padding: 11px 13px;" +
        " border-radius: 7px; cursor: pointer; border-bottom: 1px solid #F0EDE4; }" +
        ".orl-ac-opt:last-child { border-bottom: none; }" +
        ".orl-ac-opt:hover, .orl-ac-opt.active { background: #FBEAE7; }" +
        ".orl-ac-opt:active { background: #F6D9D3; }" +
        ".orl-ac-desc { font-family: 'Inter', sans-serif; font-size: 14px; color: #1E1E1C; line-height: 1.25; }" +
        ".orl-ac-code { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #8E2A20; font-weight: 700; }" +
        // No spinner arrows on the count boxes: two narrow columns can't spare
        // their width, and counts are typed, not clicked up one at a time.
        ".orl-qty-input { -moz-appearance: textfield; appearance: textfield; }" +
        ".orl-qty-input::-webkit-inner-spin-button, .orl-qty-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }" +
        ".orl-itemrow.orl-uncounted > td.orl-qtycol { background: #FBEAE7; box-shadow: inset 0 0 0 2px #B33A2E; border-radius: 6px; }" +
        ".orl-ac-empty { padding: 12px 13px; font-family: 'Inter', sans-serif; font-size: 13px; color: #8A877C; }" +
        // Odoo status line under a product: amber = saved but flagged, red = blocks Save.
        ".orl-notincat.orl-note-bad { color: #B33A2E; }" +
        // Consignment: a small C tag per product, and a switch for the whole pallet/area.
        ".orl-rowbtn.orl-ctag { width: 26px; height: 26px; border: 1.5px solid #DAD6C9; border-radius: 6px;" +
        " font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 800; color: #B7B3A5; background: #FFF; }" +
        ".orl-rowbtn.orl-ctag.on { background: #2E5AB8; border-color: #2E5AB8; color: #FFF; }" +
        ".orl-slot.filled.consign, .orl-depth-layer.filled.consign { border-color: #D9A400; background: #FFF3B0; }" +
        ".orl-slot.filled.consign-part, .orl-depth-layer.filled.consign-part { border-color: #D9A400; background: linear-gradient(135deg, #FFF3B0 50%, #F1F7F0 50%); }" +
        ".orl-slot.filled.consign::before, .orl-depth-layer.filled.consign::before {" +
        " background: repeating-linear-gradient(90deg, #E2C35A 0 3px, #F0D983 3px 9px), linear-gradient(180deg, #F5E3A1 0%, #E6C866 100%); background-blend-mode: overlay; }" +
        ".orl-slot.filled.consign::after, .orl-depth-layer.filled.consign::after { background: rgba(120,90,0,0.22); box-shadow: 46% 0 0 rgba(120,90,0,0.22); }" +
        ".orl-slot.consign .orl-itembadge, .orl-depth-layer.consign .orl-itembadge," +
        " .orl-slot.consign-part .orl-itembadge, .orl-depth-layer.consign-part .orl-itembadge { background: #B88A00; color: #FFF8DB; }" +
        ".orl-depth-layer.filled.consign .orl-depthtag, .orl-depth-layer.filled.consign-part .orl-depthtag { color: #B88A00; }" +
        ".orl-slot, .orl-depth-layer { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }" +
        "@keyframes orl-jiggle { 0% { transform: rotate(-3deg) scale(1.08); } 50% { transform: rotate(3deg) scale(1.08); } 100% { transform: rotate(-3deg) scale(1.08); } }" +
        ".orl-jiggle { animation: orl-jiggle 0.24s ease-in-out infinite; box-shadow: 0 10px 22px rgba(0,0,0,0.28); }" +
        ".orl-touchghost { transform: none !important; transition: none !important; }" +
        ".orl-slot.orl-lifted, .orl-depth-layer.orl-lifted { opacity: 0.35; }" +
        ".orl-titlerow { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }" +
        ".orl-consswitch { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 5px 12px 5px 6px;" +
        " border-radius: 999px; border: 1.5px solid #DAD6C9; background: #FFF; cursor: pointer;" +
        " font-family: 'Inter', sans-serif; font-size: 12.5px; font-weight: 600; color: #6B6A62; white-space: nowrap; }" +
        ".orl-consknob { position: relative; flex: 0 0 auto; width: 32px; height: 20px; border-radius: 10px; background: #DAD6C9; }" +
        ".orl-consknob::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;" +
        " border-radius: 50%; background: #FFF; box-shadow: 0 1px 2px rgba(0,0,0,0.25); }" +
        ".orl-cons-on { border-color: #2E5AB8; color: #2E5AB8; background: #EEF3FC; }" +
        ".orl-cons-on .orl-consknob { background: #2E5AB8; }" +
        ".orl-cons-on .orl-consknob::after { left: 14px; }" +
        ".orl-cons-partial { border-color: #8CA6DA; color: #2E5AB8; }" +
        ".orl-cons-partial .orl-consknob { background: linear-gradient(90deg, #8CA6DA 50%, #DAD6C9 50%); }" +
        ".orl-cons-partial .orl-consknob::after { left: 8px; }" +
        ".orl-actgrid { display: grid; grid-template-columns: repeat(2, 28px); gap: 3px; justify-content: end; }" +
        ".orl-actgrid .orl-rowbtn.orl-ctag { width: 28px; height: 28px; }" +
        ".orl-actgrid .orl-movebtn { grid-column: 1 / -1; width: 100%; height: 24px; border: 1.5px solid #DAD6C9; border-radius: 6px; }" +
        ".orl-actgrid .orl-movebtn.active { border-color: #C0392B; }" +
        ".orl-note-short { display: none; }" +
        ".orl-weighttag { font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 700; color: #2E5AB8; margin-top: 2px; }" +
        ".orl-qtycol.orl-wtcol { width: 92px; }" +
        // Phones: one compact line per product — name + SKU, Box, Unit, then
        // C / ✕ over a thin ⇄ — so a 20-30 product pallet isn't pages of scrolling.
        // Typed fields stay 16px (iOS zooms the page on anything smaller).
        "@media (max-width: 760px) {" +
        " .orl-modal { padding: 12px 12px 14px !important; }" +
        " .orl-modal h3 { font-size: 24px !important; }" +
        " .orl-itemtable thead { display: block; }" +
        " .orl-itemtable thead tr { display: grid; grid-template-columns: minmax(0, 1fr) 40px 40px 56px; gap: 4px; border-bottom: 1px solid #1E1E1C; }" +
        " .orl-itemtable thead th { border: none !important; padding: 4px 0 3px !important; font-size: 11px !important; font-weight: 500 !important; color: #8A877C !important; }" +
        " .orl-itemtable tr.orl-itemrow { grid-template-columns: minmax(0, 1fr) 40px 40px 56px; grid-template-areas: 'desc box unit act';" +
        "  gap: 4px; border: none; border-bottom: 0.5px solid #E4E1D8; border-radius: 0; margin-top: 0; padding: 6px 0; }" +
        " .orl-itemrow > td.orl-qtycol::before { display: none; }" +
        " .orl-itemtable.orl-has-weight thead tr, .orl-itemtable.orl-has-weight tr.orl-itemrow { grid-template-columns: minmax(0, 1fr) 40px 40px 54px 56px; }" +
        " .orl-itemtable.orl-has-weight tr.orl-itemrow { grid-template-areas: 'desc box unit wt act'; }" +
        " .orl-itemrow > td.orl-wtcol { grid-area: wt; }" +
        " .orl-itemrow .orl-qty-input[data-field^='weight'] { font-size: 16px !important; }" +
        " .orl-itemrow > td:first-child { min-width: 0; }" +
        " .orl-itemrow td:first-child .orl-cat-input { display: block; text-overflow: ellipsis; }" +
        // The SKU field: 16px so iOS won't zoom, drawn at ~11px.
        " .orl-itemrow td:first-child .orl-cat-input + .orl-cat-input { transform: scale(0.7); transform-origin: 0 50%; width: 143% !important; margin: -3px 0 -2px; padding: 0 !important; }" +
        " .orl-itemrow .orl-notincat { font-size: 11px; margin-top: 0; line-height: 1.2; }" +
        " .orl-note-long { display: none; } .orl-note-short { display: inline; }" +
        " .orl-itemrow .orl-qty-input { font-size: 19px !important; height: 34px; border: 1px solid #E4E1D8 !important; border-radius: 6px; }" +
        " .orl-actgrid { grid-template-columns: repeat(2, 26px); gap: 3px; }" +
        " .orl-actgrid .orl-rowbtn, .orl-actgrid .orl-rowbtn.orl-ctag { width: 26px; height: 26px; font-size: 12px; }" +
        " .orl-actgrid .orl-movebtn { width: 100%; height: 18px; font-size: 12px; border-width: 1px; }" +
        " .orl-consswitch { min-height: 26px; padding: 2px 9px 2px 4px; gap: 6px; font-size: 11.5px; }" +
        " .orl-consknob { width: 24px; height: 15px; }" +
        " .orl-consknob::after { width: 11px; height: 11px; }" +
        " .orl-cons-on .orl-consknob::after { left: 11px; }" +
        " .orl-cons-partial .orl-consknob::after { left: 6px; }" +
        " .orl-modal .orl-addbtn { padding: 7px !important; font-size: 12.5px !important; margin-top: 8px !important; }" +
        " .orl-ac { max-height: 44vh; border-radius: 12px; border-width: 2px; }" +
        " .orl-ac-opt { padding: 13px 14px; min-height: 48px; justify-content: center; }" +
        " .orl-ac-desc { font-size: 16px; font-weight: 500; }" +
        " .orl-ac-code { font-size: 12.5px; } }";
      st.textContent = dkCss(st.textContent);
      document.head.appendChild(st);
    }

    // Built once and reused; acMount() inserts it into the table on demand.
    acEl = document.createElement('div');
    acEl.id = 'orl-ac';
    acEl.className = 'orl-ac';
    acEl.style.display = 'none';

    const refresh = (t) => {
      acInput = t; acQuery = t.value.trim(); acMatches = catalogMatches(t.value, 50); acActive = -1;
      acShow();
    };
    document.addEventListener('input', (e) => { if (isCatInput(e.target)) refresh(e.target); });
    document.addEventListener('focusin', (e) => {
      if (isCatInput(e.target)) { refresh(e.target); return; }
      // Moving into any other field (quantity, a move selector…) closes it.
      if (acInput && !acEl.contains(e.target)) acHide();
    });

    // Pick on `click`. A click only fires for a tap, never for a finger that
    // scrolled the list, so it tells a pick from a scroll by itself. Picking on
    // pointerup (the old way) removed the list before the browser's own click
    // arrived, and that click then landed on whatever slid under the finger —
    // the next row's ✕, "+ Add item", or Save.
    acEl.addEventListener('click', (e) => {
      const opt = e.target.closest ? e.target.closest('.orl-ac-opt') : null;
      if (opt) acChoose(parseInt(opt.getAttribute('data-i'), 10));
    });
    // Keep focus (and the phone keyboard) in the field while a suggestion is tapped.
    acEl.addEventListener('mousedown', (e) => { e.preventDefault(); });

    document.addEventListener('keydown', (e) => {
      if (!acInput || !acEl || acEl.style.display === 'none' || !acMatches.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); acActive = Math.min(acActive + 1, acMatches.length - 1); acShow(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); acActive = Math.max(acActive - 1, 0); acShow(); }
      else if (e.key === 'Enter' && acActive >= 0) { e.preventDefault(); acChoose(acActive); }
      else if (e.key === 'Escape') { acHide(); }
    });

    // The list stays up until a product is picked or the user moves on. Touching
    // the pallet to scroll it — or the keyboard closing — used to dismiss it
    // (any pointerdown outside the list counted), so reaching the lower
    // suggestions made them disappear. Now only tapping another control closes
    // it; moving into another field is handled by focusin above.
    document.addEventListener('click', (e) => {
      if (!acInput) return;
      if (acEl.contains(e.target) || isCatInput(e.target)) return;
      if (e.target.closest && e.target.closest('button, a, select, [onclick]')) acHide();
    }, true);
    // The list lives in the document flow, so it moves with the page when the
    // user scrolls — nothing to reposition. We only react to the keyboard
    // appearing/resizing (visualViewport) to keep the focused field, and the
    // list beneath it, from ending up hidden behind the keyboard — including a
    // field just focused by "+ Add product", before anything has been typed.
    const keepInView = () => {
      if (!acInput || !acInput.isConnected) return;
      const listOpen = acEl && acEl.style.display !== 'none';
      if (!listOpen && document.activeElement !== acInput) return;
      acEnsureVisible();
      acFit();
    };
    window.addEventListener('resize', keepInView);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', keepInView);
    }
  }

  /* ---------------- AUDIT TRAIL ---------------- */
  const AUDIT_KEY = 'wh-audit-log';
  const AUDIT_MAX = 600;
  let auditLog = [];
  const CURRENT_USER = window.ODOO_USER || 'Buyer';
  async function loadAudit() {
    try {
      const r = await STORE.get(AUDIT_KEY).catch(() => null);
      auditLog = r ? JSON.parse(r.value) : [];
    } catch (e) { auditLog = []; }
    if (!Array.isArray(auditLog)) auditLog = [];
  }
  async function saveAudit() {
    try { await STORE.set(AUDIT_KEY, JSON.stringify(auditLog.slice(0, AUDIT_MAX))); }
    catch (e) { console.error('Failed to save audit log', e); }
  }
  function logAudit(action, detail) {
    auditLog.unshift(Object.assign({ t: Date.now(), u: CURRENT_USER, a: action }, detail || {}));
    if (auditLog.length > AUDIT_MAX) auditLog.length = AUDIT_MAX;
    saveAudit();
  }
  // Box and unit counts. `quantity` is the BOX count (every count taken before
  // the split was boxes), `quantityUnit` the loose units. They are kept apart
  // and never added together — conversion is done outside the app. In an open
  // editor an empty box is null, so a product with neither count can be refused.
  function boxOf(it) { const n = parseInt(it && it.quantity, 10); return n > 0 ? n : 0; }
  function unitOf(it) { const n = parseInt(it && it.quantityUnit, 10); return n > 0 ? n : 0; }
  // Weights: pounds (counted in the Fish Fridge) and kilograms (Meat Fridge),
  // two decimals, null when not counted. A weight stays with its product line
  // wherever the line is moved and is never converted from one unit to the other.
  const WEIGHTS = [['weightLbs', 'LBS', 'lbs'], ['weightKg', 'KG', 'kg']];
  function wOf(v) {
    if (v === undefined || v === null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
  }
  function parseWeight(v) {
    const t = String(v == null ? '' : v).trim().replace(',', '.');
    return t ? wOf(t) : null;
  }
  function fmtWeight(lbs, kg) {
    const parts = [];
    if (lbs != null) parts.push(lbs + ' LBS');
    if (kg != null) parts.push(kg + ' KG');
    return parts.join(' · ');
  }
  function fmtCount(box, unit, lbs, kg) {
    box = box || 0; unit = unit || 0;
    const w = fmtWeight(lbs, kg);
    if (w && !box && !unit) return w;
    const c = !unit ? box + ' box' : (box ? box + ' box · ' : '') + unit + ' unit';
    return w ? c + ' · ' + w : c;
  }
  // A weight a line carries but this editor has no box for (e.g. LBS on a
  // pallet, or KG in the Fish Fridge): shown read-only under the product.
  function weightTagHtml(item, editableField) {
    const w = WEIGHTS.filter(([f]) => f !== editableField && item[f] != null).map(([f, label]) => item[f] + ' ' + label);
    return w.length ? `<div class="orl-weighttag">${esc(w.join(' · '))}</div>` : '';
  }
  function parseCount(v) {
    const t = String(v == null ? '' : v).trim();
    if (!t) return null;
    const n = parseInt(t, 10);
    return Number.isFinite(n) ? Math.max(0, n) : null;
  }
  // A stored item as an editable row.
  function editRow(i) {
    return { sku: i.sku || '', description: i.description || '', quantity: boxOf(i), quantityUnit: unitOf(i),
             weightLbs: wOf(i.weightLbs), weightKg: wOf(i.weightKg), consignment: !!i.consignment };
  }
  // An editor row as it is saved: an empty count beside a filled one is 0.
  function savedRow(it) {
    return { sku: (it.sku || '').trim(), description: (it.description || '').trim(),
             quantity: it.quantity == null ? 0 : it.quantity, quantityUnit: it.quantityUnit == null ? 0 : it.quantityUnit,
             weightLbs: wOf(it.weightLbs), weightKg: wOf(it.weightKg), consignment: !!it.consignment };
  }
  function hasProduct(it) { return !!((it.sku || '').trim() || (it.description || '').trim()); }
  function isUncounted(it) {
    return hasProduct(it) && it.quantity == null && it.quantityUnit == null && it.weightLbs == null && it.weightKg == null;
  }

  // An item move takes all of a product line or only part of it. The Box and
  // Unit fields start at the full count; a field nobody touched means "all of
  // it", and one cleared beside a filled one is 0. ed.itemMoveAmount holds only
  // what was typed.
  function moveHave(item) {
    return { box: item.quantity == null ? 0 : item.quantity, unit: item.quantityUnit == null ? 0 : item.quantityUnit,
             lbs: wOf(item.weightLbs), kg: wOf(item.weightKg) };
  }
  const isWeightAmt = f => f === 'lbs' || f === 'kg';
  function moveAmountHtml(editor, ed, item) {
    const a = ed.itemMoveAmount || {};
    const have = moveHave(item);
    const fields = [['box', 'Box'], ['unit', 'Units']]
      .concat(WEIGHTS.filter(([, , f]) => have[f] != null).map(([, label, f]) => [f, label]));
    return `<div class="orl-movegrid">` + fields.map(([f, label]) => {
      const v = a[f] === undefined ? String(have[f]) : (a[f] == null ? '' : String(a[f]));
      return `
            <div class="orl-movefield">
              <label>${label} to move <span class="orl-movehave">(of ${have[f]})</span></label>
              <input ${isWeightAmt(f) ? 'type="text" inputmode="decimal" autocomplete="off"' : 'type="number" min="0" inputmode="numeric"'} class="orl-moveamt" data-editor="${editor}" data-field="${f}" data-shown="${v}"
                     value="${v}" placeholder="0" onfocus="ORL.selectQty(this)" onchange="ORL.setItemMoveAmount('${editor}', '${f}', this.value)">
            </div>`;
    }).join('') + `</div>`;
  }
  // A count edited while the move panel is open: untouched amount fields
  // follow it, so what is shown is what "all" will move.
  function syncMoveAmount(editor, ed) {
    const item = ed && ed.itemMoveIndex != null && ed.items[ed.itemMoveIndex];
    if (!item) return;
    const have = moveHave(item);
    root.querySelectorAll('.orl-moveamt[data-editor="' + editor + '"]').forEach(q => {
      const f = q.getAttribute('data-field');
      const lab = q.parentNode.querySelector('.orl-movehave');
      if (lab) lab.textContent = '(of ' + have[f] + ')';
      if ((ed.itemMoveAmount || {})[f] !== undefined || q.value !== q.getAttribute('data-shown')) return;
      q.value = String(have[f]);
      q.setAttribute('data-shown', q.value);
    });
  }
  function commitMoveAmount(editor, ed) {
    root.querySelectorAll('.orl-moveamt[data-editor="' + editor + '"]').forEach(q => {
      if (q.value === q.getAttribute('data-shown')) return;
      ed.itemMoveAmount = ed.itemMoveAmount || {};
      const f = q.getAttribute('data-field');
      ed.itemMoveAmount[f] = isWeightAmt(f) ? parseWeight(q.value) : parseCount(q.value);
    });
  }
  // item is a savedRow (numbers). Returns { box, unit, full } or { error }.
  function resolveMoveAmount(ed, item) {
    const a = ed.itemMoveAmount || {};
    let box = a.box === undefined ? item.quantity : a.box;
    let unit = a.unit === undefined ? item.quantityUnit : a.unit;
    const have = moveHave(item);
    // A weight only moves on a line that has one; untouched means all of it.
    const w = {};
    for (const [, label, f] of WEIGHTS) {
      if (have[f] == null) { w[f] = null; continue; }
      const v = a[f] === undefined ? have[f] : a[f];
      w[f] = v == null ? 0 : v;
      if (w[f] > have[f]) return { error: 'There is only ' + have[f] + ' ' + label + ' here — you cannot move ' + w[f] + '.' };
    }
    if (box == null && unit == null && !w.lbs && !w.kg) return { error: 'Enter how many to move.' };
    box = box || 0; unit = unit || 0;
    if (!box && !unit && !w.lbs && !w.kg) return { error: 'Enter how many to move — 0 moves nothing.' };
    if (box > item.quantity) return { error: 'There ' + (item.quantity === 1 ? 'is' : 'are') + ' only ' + item.quantity + ' box here — you cannot move ' + box + '.' };
    if (unit > item.quantityUnit) return { error: 'There ' + (item.quantityUnit === 1 ? 'is' : 'are') + ' only ' + item.quantityUnit + ' unit here — you cannot move ' + unit + '.' };
    const full = box === item.quantity && unit === item.quantityUnit &&
      (have.lbs == null || w.lbs === have.lbs) && (have.kg == null || w.kg === have.kg);
    return { box, unit, lbs: w.lbs, kg: w.kg, full };
  }
  // The part of a line that moves, and what stays behind on a partial move.
  function movedPart(item, amt) {
    return Object.assign({}, item, { quantity: amt.box, quantityUnit: amt.unit, weightLbs: amt.lbs, weightKg: amt.kg });
  }
  function leaveRest(line, item, amt) {
    line.quantity = item.quantity - amt.box;
    line.quantityUnit = item.quantityUnit - amt.unit;
    if (amt.lbs != null) line.weightLbs = wOf(item.weightLbs - amt.lbs);
    if (amt.kg != null) line.weightKg = wOf(item.weightKg - amt.kg);
  }

  /* ---------------- ODOO RULES ---------------- */
  // Where a product stands against the Odoo list:
  //   ok         — an Odoo SKU (or an empty row)
  //   notinodoo  — typed description only; saved with NO SKU and flagged "Not in Odoo"
  //   retired    — its SKU dropped out of a later upload; kept, flagged
  //   unknownsku — a SKU the Odoo list doesn't have; refused (never becomes a product)
  //   ambiguous  — a description two Odoo SKUs share; refused until one is picked
  function itemStatus(it) {
    const sku = String(it.sku || '').trim();
    if (sku) {
      const cat = catalogByCode(sku);
      if (!cat) return 'unknownsku';
      return cat.x ? 'retired' : 'ok';
    }
    const desc = String(it.description || '').trim();
    if (!desc) return 'ok';
    if (catalogByDesc(desc)) return 'ok';
    return descIsAmbiguous(desc) ? 'ambiguous' : 'notinodoo';
  }
  // `short` is what the compact phone row has room for; Save still explains in full.
  const STATUS_NOTE = {
    notinodoo: { text: 'Not in Odoo — saved with no SKU', short: 'Not in Odoo', bad: false },
    retired: { text: 'No longer in Odoo list', short: 'No longer in Odoo list', bad: false },
    unknownsku: { text: 'This SKU is not in the Odoo list — pick the product from the list, or clear the SKU', short: 'SKU not in Odoo list', bad: true },
    ambiguous: { text: 'Two Odoo products have this name — pick the right one from the list', short: 'Pick the exact product', bad: true }
  };
  function noteInnerHtml(n) {
    return `<span class="orl-note-long">${esc(n.text)}</span><span class="orl-note-short">${esc(n.short)}</span>`;
  }
  function itemNoteHtml(it) {
    const n = STATUS_NOTE[itemStatus(it)];
    return n ? `<div class="orl-notincat${n.bad ? ' orl-note-bad' : ''}">${noteInnerHtml(n)}</div>` : '';
  }
  // The same product twice on one pallet would have one count overwrite the
  // other when saved, so it is refused: the SKU, or for a product with no SKU,
  // its description (case and spacing ignored).
  function productKey(it) {
    const sku = String(it.sku || '').trim();
    return sku ? 'S:' + sku.toUpperCase() : 'D:' + String(it.description || '').trim().replace(/\s+/g, ' ').toUpperCase();
  }
  // Why a list of rows can't be saved as it stands, or null when it can.
  function invalidReason(items) {
    const seen = {};
    for (const it of items) {
      if (!hasProduct(it)) continue;
      const st = itemStatus(it);
      if (st === 'unknownsku') return 'SKU ' + String(it.sku).trim() + ' is not in the Odoo list. Pick the product from the list, or clear the SKU to save it as "Not in Odoo".';
      if (st === 'ambiguous') return 'Two Odoo products are called “' + String(it.description).trim() + '”. Pick the right one from the list.';
      const k = productKey(it);
      if (seen[k]) return (it.description || it.sku) + ' is on this pallet twice. Put its whole count on one line.';
      seen[k] = 1;
    }
    return null;
  }
  // Consignment state of an open editor, from its products: 'on' (all),
  // 'off' (none) or 'partial'. An editor with no product yet follows its switch.
  function palletConsState(ed) {
    const products = ed.items.filter(hasProduct);
    if (!products.length) return ed.consignDefault ? 'on' : 'off';
    const on = products.filter(it => it.consignment).length;
    return on === products.length ? 'on' : on === 0 ? 'off' : 'partial';
  }
  // Rack view colour for a pallet: yellow when every product on it is
  // consignment, half yellow / half green when only some are, else green.
  function consClass(items) {
    if (!items || !items.length) return '';
    const on = items.filter(it => it.consignment).length;
    return on === items.length ? ' consign' : on ? ' consign-part' : '';
  }
  function consSwitchHtml(editor, ed, what) {
    const st = palletConsState(ed);
    const label = st === 'partial' ? 'Consignment · some' : 'Consignment';
    const tip = st === 'on' ? 'Tap to mark every product in this ' + what + ' as NOT consignment'
      : 'Tap to mark every product in this ' + what + ' as consignment';
    return `<button class="orl-consswitch orl-cons-${st}" onclick="ORL.togglePalletConsignment('${editor}')"
              aria-pressed="${st === 'on'}" title="${tip}"><span class="orl-consknob"></span>${label}</button>`;
  }
  function consTagHtml(editor, it, i) {
    return `<button class="orl-rowbtn orl-ctag${it.consignment ? ' on' : ''}" onclick="ORL.toggleItemConsignment('${editor}', ${i})"
              aria-pressed="${!!it.consignment}" aria-label="Consignment" title="${it.consignment ? 'Consignment — tap to unmark' : 'Not consignment — tap to mark as consignment'}">C</button>`;
  }

  function itemKeyOf(it) { return (it.sku || '').trim().toUpperCase() + '|' + (it.description || '').trim().toUpperCase(); }
  function tallyItems(list) {
    const out = {};
    (list || []).forEach(it => {
      const k = itemKeyOf(it);
      if (!k.replace('|', '')) return;
      if (!out[k]) out[k] = { sku: (it.sku || '').trim(), description: (it.description || '').trim(), qty: 0, qtyUnit: 0, cons: false };
      out[k].qty += boxOf(it);
      out[k].qtyUnit += unitOf(it);
      out[k].cons = !!it.consignment;
    });
    return out;
  }
  // Writes one audit entry per real change between a slot's old and new contents.
  function logItemDiff(loc, whName, before, after) {
    const b = tallyItems(before), a = tallyItems(after);
    const keys = {};
    Object.keys(b).forEach(k => keys[k] = 1);
    Object.keys(a).forEach(k => keys[k] = 1);
    Object.keys(keys).forEach(k => {
      const ob = b[k], oa = a[k];
      if (!ob && oa) logAudit('added', { loc, wh: whName, sku: oa.sku, desc: oa.description, qty: oa.qty, qtyUnit: oa.qtyUnit });
      else if (ob && !oa) logAudit('removed', { loc, wh: whName, sku: ob.sku, desc: ob.description, qty: ob.qty, qtyUnit: ob.qtyUnit });
      else if (ob && oa && (ob.qty !== oa.qty || ob.qtyUnit !== oa.qtyUnit)) logAudit('qty', { loc, wh: whName, sku: oa.sku, desc: oa.description, qty: oa.qty, qtyUnit: oa.qtyUnit, prevQty: ob.qty, prevQtyUnit: ob.qtyUnit });
      if (ob && oa && ob.cons !== oa.cons) logAudit('consignment', { loc, wh: whName, sku: oa.sku, desc: oa.description, qty: oa.qty, qtyUnit: oa.qtyUnit, cons: oa.cons });
    });
  }
  function auditActionLabel(a, e) {
    return a === 'added' ? 'Added' : a === 'removed' ? 'Removed' : a === 'qty' ? 'Qty changed'
      : a === 'moved' ? 'Moved' : a === 'swapped' ? 'Swapped' : a === 'cleared' ? 'Cleared'
      : a === 'consignment' ? (e && e.cons ? 'Consignment' : 'Not consignment')
      : a === 'catalog' ? 'Odoo list uploaded' : a;
  }
  function auditActionColor(a) {
    return a === 'added' ? '#3F7D4E' : a === 'removed' || a === 'cleared' ? '#B33A2E'
      : a === 'qty' ? '#B07A12' : a === 'catalog' ? '#55534C' : '#2E5AB8';
  }
  function timeAgo(ts) {
    const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
    const d = Math.round(h / 24); if (d < 8) return d + ' d ago';
    return new Date(ts).toLocaleDateString();
  }

  function defaultRowsFor(wh) {
    return wh.rackIds.map(id => ({ id, name: 'Rack #' + id, palletsPerColumn: 2 }));
  }

  function idSort(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true }); }

  async function loadWarehouseData(whId) {
    const wh = WAREHOUSES[whId];
    const prefix = wh.storagePrefix || '';
    let rows, data, floorData;

    try {
      const rowsRes = await STORE.get(prefix + 'rack-rows').catch(() => null);
      rows = rowsRes ? JSON.parse(rowsRes.value) : defaultRowsFor(wh);
    } catch (e) { rows = defaultRowsFor(wh); }

    try {
      const dataRes = await STORE.get(prefix + 'rack-data').catch(() => null);
      data = dataRes ? JSON.parse(dataRes.value) : {};
    } catch (e) { data = {}; }

    try {
      const floorRes = await STORE.get(prefix + 'floor-data').catch(() => null);
      floorData = floorRes ? JSON.parse(floorRes.value) : {};
    } catch (e) { floorData = {}; }

    if (!rows.length) rows = defaultRowsFor(wh);
    const expectedIds = [...wh.rackIds].sort(idSort);
    const storedIds = rows.map(r => r.id).sort(idSort);
    if (JSON.stringify(storedIds) !== JSON.stringify(expectedIds)) rows = defaultRowsFor(wh);

    // drop any saved pallet data sitting on slots that don't really exist in this warehouse's layout
    Object.keys(data).forEach(rowId => {
      Object.keys(data[rowId]).forEach(code => {
        const [level, pos] = code.split('-');
        const l = wh.layout[rowId];
        const exists = !!l && l.exists.has(level + '-' + pos);
        if (!exists) { delete data[rowId][code]; return; }
        const v = data[rowId][code];
        if (v && !Array.isArray(v)) data[rowId][code] = [v]; // migrate old single-object format
      });
    });

    whCache[whId] = { rows, data, floorData };
    return whCache[whId];
  }

  async function loadState() {
    await Promise.all(Object.keys(WAREHOUSES).map(loadWarehouseData));
    await loadAudit();
    state.ready = true;
    render();
  }

  function storageKey(base) { return (CURRENT_WH.storagePrefix || '') + base; }

  async function saveRows() {
    try { await STORE.set(storageKey('rack-rows'), JSON.stringify(state.rows)); }
    catch (e) { console.error('Failed to save rows', e); }
  }
  // Every pallet/floor write must reach the shared inventory (window.ODOO_STORAGE ->
  // server action -> inventory_placements). If the server says it didn't sync,
  // warn loudly instead of failing silently, so an entry is never quietly left
  // on one device instead of the general warehouse inventory.
  async function persist(key, value, label) {
    try {
      const res = await STORE.set(key, value);
      if (res && res.ok === false) {
        console.error('Inventory save rejected:', res.error);
        showFlash('⚠ ' + label + ' did not sync to the main inventory — check your connection and try again.');
        return false;
      }
      return true;
    } catch (e) {
      console.error('Failed to save ' + label, e);
      showFlash('⚠ ' + label + ' failed to sync to the main inventory.');
      return false;
    }
  }
  async function saveData() {
    return persist(storageKey('rack-data'), JSON.stringify(state.data), 'Pallet update');
  }

  // Targeted save: writes ONLY the one slot/floor that changed, so a save can
  // never delete items other people added elsewhere in the shared warehouse.
  // This replaces the whole-blob saveData()/saveFloorData() for every per-edit
  // path; those blob saves are kept only for the (rare) full-warehouse reset.
  async function persistLocation(payload, label) {
    if (!STORE.writeLocation) {
      // Older host without the targeted bridge — fall back to the blob save.
      return payload.scope === 'floor' ? saveFloorData() : saveData();
    }
    pendingSaves++; // pause live refresh until this write lands, so it can't
                    // momentarily read back stale data and undo the edit on screen
    try {
      const res = await STORE.writeLocation(payload);
      if (res && res.ok === false) {
        console.error('Inventory save rejected:', res.error);
        // The server says why (e.g. a SKU not in the Odoo list) — show that.
        showFlash('⚠ ' + (res.error || label + ' was not saved — check your connection and try again.'));
        return false;
      }
      return true;
    } catch (e) {
      console.error('Failed to save ' + label, e);
      showFlash('⚠ ' + label + ' was not saved — check your connection and try again.');
      return false;
    } finally {
      pendingSaves--;
    }
  }
  function cellItemsFor(whId, rowId, code) {
    const d = whCache[whId] && whCache[whId].data;
    return (d && d[rowId] && d[rowId][code]) || [];
  }
  function cellPayload(whId, rowId, code) {
    return { unit: whId, scope: 'rack', rackId: String(rowId), slotCode: code, items: cellItemsFor(whId, rowId, code) };
  }
  function saveCellFor(whId, rowId, code) {
    return persistLocation(cellPayload(whId, rowId, code), 'Pallet update');
  }
  function saveCell(rowId, code) { return saveCellFor(state.warehouseId, rowId, code); }
  function floorItemsFor(whId, floorId) {
    const f = whCache[whId] && whCache[whId].floorData;
    return (f && f[floorId]) || [];
  }
  function floorPayload(whId, floorId) {
    return { unit: whId, scope: 'floor', floorId: String(floorId), items: floorItemsFor(whId, floorId) };
  }
  function saveFloorFor(whId, floorId) {
    return persistLocation(floorPayload(whId, floorId), 'Floor update');
  }
  function saveFloor(floorId) { return saveFloorFor(state.warehouseId, floorId); }

  // A move saves the location gaining the pallet and the one losing it in ONE
  // server transaction (both or neither), and the server logs it as "Moved".
  // If it fails, the areas involved are re-read from the server so the screen
  // shows what is really saved — never a pallet in two places or in none.
  async function persistMove(target, source) {
    pendingSaves++;
    let ok = false;
    try {
      const res = await STORE.writeMove(target, source);
      ok = !(res && res.ok === false);
      if (!ok) showFlash('⚠ ' + ((res && res.error) || 'The move was not saved — check your connection and try again.'));
    } catch (e) {
      console.error('Move failed', e);
      showFlash('⚠ The move was not saved — check your connection and try again.');
    } finally {
      pendingSaves--;
    }
    if (!ok) {
      const ids = [...new Set([target.unit, source.unit])];
      await Promise.all(ids.map(id => loadWarehouseData(id).catch(() => null)));
      const cache = whCache[state.warehouseId];
      if (cache) { state.rows = cache.rows; state.data = cache.data; state.floorData = cache.floorData; }
    }
    return ok;
  }

  // True when re-rendering now would disrupt the user or discard un-shown input.
  function isBusyEditing() {
    if (state.editing || state.floorEditing || state.placing || isDragging) return true;
    if (pendingSaves > 0) return true;
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return true;
    return false;
  }
  // Read-only pull of the shared inventory for the current warehouse, so people
  // see each other's changes live. Uses the same GET-only merge helpers as the
  // save flow — it NEVER writes — and only re-renders when something changed and
  // the user isn't mid-edit, so it can't wipe or revert anyone's entry.
  async function liveRefresh() {
    if (!state.ready || refreshing || document.hidden || isBusyEditing()) return;
    refreshing = true;
    try {
      const beforeR = JSON.stringify(state.data);
      const beforeF = JSON.stringify(state.floorData);
      let changed = false;
      if (await mergeRackDataFromServer()) changed = changed || JSON.stringify(state.data) !== beforeR;
      if (await mergeFloorDataFromServer()) changed = changed || JSON.stringify(state.floorData) !== beforeF;
      // The user may have started editing while we were fetching — re-check
      // before touching the DOM so we never interrupt them.
      if (changed && !isBusyEditing()) render();
    } catch (e) {
      // Network hiccup — keep whatever we have; try again next tick.
    } finally {
      refreshing = false;
    }
  }
  function startLiveRefresh() {
    if (liveTimer) return;
    liveTimer = setInterval(() => { liveRefresh().catch(() => {}); }, LIVE_REFRESH_MS);
  }

  async function saveDataForWarehouse(whId) {
    const wh = WAREHOUSES[whId];
    await persist((wh.storagePrefix || '') + 'rack-data', JSON.stringify(whCache[whId].data), 'Pallet update');
  }
  async function saveFloorData() {
    return persist(storageKey('floor-data'), JSON.stringify(state.floorData), 'Floor update');
  }

  // Before saving an edit, pull the freshest shared copy of this unit so we only
  // change the one slot the user touched and never clobber items other people
  // added while this editor was open (the whole warehouse is one shared list).
  // A failed/empty read is ignored so we never wipe on a hiccup.
  async function mergeRackDataFromServer() {
    const prefix = CURRENT_WH.storagePrefix || '';
    let res = null;
    try { res = await STORE.get(prefix + 'rack-data'); } catch (e) { res = null; }
    if (!res || res.value == null) return false;
    let data;
    try { data = JSON.parse(res.value); } catch (e) { return false; }
    if (!data || typeof data !== 'object') return false;
    Object.keys(data).forEach(rowId => {
      Object.keys(data[rowId] || {}).forEach(code => {
        const [level, pos] = code.split('-');
        const l = CURRENT_WH.layout[rowId];
        if (!l || !l.exists.has(level + '-' + pos)) { delete data[rowId][code]; return; }
        const v = data[rowId][code];
        if (v && !Array.isArray(v)) data[rowId][code] = [v];
      });
    });
    state.data = data;
    if (whCache[state.warehouseId]) whCache[state.warehouseId].data = data;
    return true;
  }
  async function mergeFloorDataFromServer() {
    const prefix = CURRENT_WH.storagePrefix || '';
    let res = null;
    try { res = await STORE.get(prefix + 'floor-data'); } catch (e) { res = null; }
    if (!res || res.value == null) return false;
    let data;
    try { data = JSON.parse(res.value); } catch (e) { return false; }
    if (!data || typeof data !== 'object') return false;
    state.floorData = data;
    if (whCache[state.warehouseId]) whCache[state.warehouseId].floorData = data;
    return true;
  }

  async function switchWarehouse(whId) {
    const wh = WAREHOUSES[whId];
    if (!wh) return;
    if (!whCache[whId]) await loadWarehouseData(whId);
    const cache = whCache[whId];
    CURRENT_WH = wh;
    RACK_IDS = wh.rackIds;
    RACK_LAYOUT = wh.layout;
    FLOOR_IDS = wh.floorIds;
    state.warehouseId = whId;
    state.rows = cache.rows;
    state.data = cache.data;
    state.floorData = cache.floorData;
    state.activeRowId = cache.rows[0] ? cache.rows[0].id : null;
    state.screen = 'overview';
    render();
  }

  function floorItems(floorId) { return state.floorData[floorId] || []; }
  function setFloorItems(floorId, items) {
    // Keep emptied areas as [] so a save still conveys "now empty" (see setCellItems).
    state.floorData[floorId] = items || [];
  }

  function getRow(id) { return state.rows.find(r => r.id === id); }
  function cellItems(rowId, code) {
    return (state.data[rowId] && state.data[rowId][code]) || [];
  }
  function setCellItems(rowId, code, items) {
    if (!state.data[rowId]) state.data[rowId] = {};
    // Keep emptied slots as [] (don't drop the key) so a save still tells the
    // server "this location is now empty" — otherwise, under location-scoped
    // saving, clearing a slot wouldn't remove its items.
    state.data[rowId][code] = items || [];
  }

  function updateRowField(rowId, field, value) {
    const row = getRow(rowId);
    if (!row) return;
    row[field] = value;
    saveRows();
    render();
  }

  function openEditor(rowId, level, pos) {
    const code = level + '-' + pos;
    const items = cellItems(rowId, code).map(editRow);
    // A pallet whose products are all consignment stays a consignment pallet:
    // anything added to it starts as consignment too.
    const consignDefault = items.length > 0 && items.every(it => it.consignment);
    // An item picked from the catalog ("place this somewhere") lands here pre-filled.
    if (state.placing && items.length < MAX_ITEMS) {
      items.push({ sku: state.placing.sku, description: state.placing.description, quantity: null, quantityUnit: null, consignment: consignDefault });
    }
    state.editing = {
      rowId, level, pos, items, showMove: false, moveTarget: { whId: state.warehouseId, rowId, level, pos },
      itemMoveIndex: null, itemMoveTarget: null, consignDefault
    };
    render();
  }
  function closeEditor() {
    state.editing = null;
    render();
  }

  // A value passed as a string argument inside an onclick="…" attribute. esc()
  // alone turned an apostrophe into &#39;, which the browser decodes back into a
  // bare ' — so "HUILE D'OLIVE" broke the handler and the button did nothing.
  function jsArg(s) { return esc(JSON.stringify(String(s == null ? '' : s))); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // In-page yes/no dialog, in place of window.confirm(). confirm() silently
  // returns false inside a sandboxed iframe or app webview — no dialog, the
  // action simply never happens, and the button looks dead. Mounted on the host
  // element, outside #orl-root, so a render() underneath can't destroy it.
  // Resolves true only for the confirm button; Cancel and Escape resolve false.
  function askConfirm(message, okLabel, danger) {
    return new Promise(resolve => {
      const wrap = document.createElement('div');
      wrap.className = 'orl-overlay';
      wrap.style.zIndex = '60';
      wrap.innerHTML =
        dkHtml('<div class="orl-modal" role="alertdialog" aria-modal="true" style="width:min(400px, 92vw);">' +
          '<div style="font-family:\'Inter\',sans-serif; font-size:15px; line-height:1.45; color:#1E1E1C;">' + esc(message) + '</div>' +
          '<div class="orl-modalbtns">' +
            '<button class="orl-btn" data-answer="no">Cancel</button>' +
            '<button class="orl-btn ' + (danger ? 'orl-danger' : 'orl-primary') + '" data-answer="yes">' + esc(okLabel) + '</button>' +
          '</div>' +
        '</div>');
      const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(false); } };
      function done(answer) {
        document.removeEventListener('keydown', onKey, true);
        wrap.remove();
        resolve(answer);
      }
      wrap.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('button[data-answer]');
        if (b) done(b.getAttribute('data-answer') === 'yes');
      });
      document.addEventListener('keydown', onKey, true);
      hostEl.appendChild(wrap);
      // Cancel holds focus, so a stray Enter never confirms a destructive action.
      wrap.querySelector('[data-answer="no"]').focus();
    });
  }

  async function onceAtATime(ed, run) {
    if (!ed || ed.busy || ed.saving) return;
    ed.busy = true;
    try { await run(); } finally { ed.busy = false; }
  }

  // The flash banner is patched in place, never via render(). A full render
  // here (and again when it timed out 2.4s later) rebuilt an open pallet editor
  // mid-typing: the field lost focus, the keyboard dropped, the suggestion list
  // vanished and any text not yet committed was thrown away.
  function paintFlash() {
    let el = root.querySelector(':scope > .orl-flash');
    if (!state.flash) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'orl-flash'; root.appendChild(el); }
    el.textContent = state.flash;
  }
  function showFlash(msg) {
    state.flash = msg;
    paintFlash();
    clearTimeout(flashTimer);
    // Warnings (sync failures) stay up long enough to actually read.
    const ms = /^⚠/.test(msg) ? 6000 : 2400;
    flashTimer = setTimeout(() => { state.flash = null; paintFlash(); }, ms);
  }

  // Strips the internal depth suffix (a/b/c) from a position or full location string for
  // display, and looks up its human tag using the rack's actual depth count — e.g. for a
  // 3-deep rack, "1b" -> {clean:"1", tag:"Middle", suffix:"b"}; for a 2-deep rack,
  // "1b" -> {clean:"1", tag:"Rear", suffix:"b"}.
  function depthInfo(rackId, str) {
    const m = String(str).match(/^(.*\d)([abc])$/);
    if (!m) return { clean: String(str), tag: '', suffix: '' };
    return { clean: m[1], tag: depthTagFor(rackId, m[2]), suffix: m[2] };
  }

  // "15-B-3" style display label for a rack slot, with the depth suffix kept only when it matters.
  function fullLoc(rowId, level, pos) {
    const di = depthInfo(rowId, rowId + '-' + level + '-' + pos);
    return di.clean + (di.tag && di.tag !== 'Front' ? di.suffix : '');
  }

  function rackFillStats(row) {
    const total = (RACK_LAYOUT[row.id] && RACK_LAYOUT[row.id].exists.size) || 0;
    let filled = 0;
    const d = state.data[row.id] || {};
    Object.keys(d).forEach(code => { if (d[code] && d[code].length) filled++; });
    return { filled, total };
  }

  /* ---------------- OVERVIEW ---------------- */
  function renderOverviewDry() {
    const vaisle = (label, floorId, grow, extraClass) => {
      const count = floorId ? floorItems(floorId).length : 0;
      const cls = 'orl-vaisle' + (floorId ? ' orl-vaisle-clickable' : '') + (extraClass ? ' ' + extraClass : '');
      const clickAttr = floorId ? `class="${cls}" onclick="ORL.openFloorEditor(${floorId})" title="${esc(label)} — click to log pallets stored on the floor here"` : `class="${cls}"`;
      return `
      <div ${clickAttr} style="${grow === true ? 'flex:1 1 0;' : (typeof grow === 'number' ? 'flex:' + grow + ' 1 0;' : '')}">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel">${esc(label)}${count ? ` · ${count}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;
    };
    const pair = (a, b, divider, variantA, variantB) => `
      <div class="orl-pairgroup ${(variantA === 'thin' || variantB === 'thin') ? 'orl-thinpair' : ''}">
        ${runWrap(getRow(a), 'v', 'flex:0 0 80px; min-height:480px;', 480)}
        ${divider === 'wall'
          ? `<div class="orl-wall" title="Wall"><div class="orl-wallline"></div></div>`
          : `<div class="orl-pairbrace" title="Shared back-to-back frame"></div>`}
        ${runWrap(getRow(b), 'v', 'flex:0 0 80px; min-height:480px;', 480)}
      </div>`;
    const wall = `<div class="orl-wall" title="Wall"><div class="orl-wallline"></div></div>`;
    const rack5Corner = `
      <div class="orl-cornerwrap" style="flex-direction:column;">
        <div style="flex:1 1 0; min-height:0; width:100%; display:flex; flex-direction:column; align-items:center; justify-content:flex-start;">
          <div style="width:100%; height:82%; border:2px dashed #A6A398; border-radius:8px; background:#DCEAF5; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:18px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px; cursor:pointer;" onclick="ORL.enterWarehouse('freezer')" title="Freezer">Freezer</div>
        </div>
        <div style="flex:0 0 150px; width:100%; display:flex; align-items:stretch;">
          <div class="orl-cornerspacer"></div>
          ${runWrap(getRow(5), 'v', 'flex:1 1 0; min-width:0;', 150)}
        </div>
      </div>`;

    // Rack #17 now runs full height to the top wall. Rack #16 sits only above the
    // (widened) Floor 3 aisle, between Rack #17 and Rack #15.
    const floor3Group = `
      <div class="orl-capgroup">
        ${runWrap(getRow(16), 'h', 'flex:0 0 auto; min-height:90px;', 73)}
        ${vaisle('Floor 3', 3, true)}
      </div>`;

    const mainHtml = runWrap(getRow(17), 'v', 'flex:0 0 80px; min-height:480px;', 480) + floor3Group + pair(15, 13, null, 'thin', 'thin') + vaisle('Floor 2', 2, 0.9, 'orl-floorshift') + pair(12, 11, 'wall', 'thin', 'thin')
      + vaisle('Floor 1', 1, 0.9, 'orl-floorshift') + runWrap(getRow(10), 'v', 'flex:0 0 80px; min-height:480px;', 480) + wall + rack5Corner;

    // Everything below is sized with proportional flex weights (not fixed pixels) so the
    // blueprint always exactly fills the card at any width — no horizontal scrolling ever.
    // Rack #14's offset/width weights (1.9 / 2.55) mirror Rack17+Floor3 and Pair15/13+Floor2
    // above it, so its right edge always lands exactly where Rack #12 begins.
    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll">
        <div class="orl-blueprintbody" style="border:3px solid #2A2925; border-radius:6px; padding:6px; box-sizing:border-box;">
          <div class="orl-mainrow">${mainHtml}</div>
          <div class="orl-haisle">
            <div class="orl-haisleline"></div>
            <div class="orl-haiselabel">Aisle</div>
            <div class="orl-haisleline"></div>
          </div>
          <div class="orl-bottomrow">
            <div class="orl-bottomspacer" style="display:flex; align-items:stretch; justify-content:center;">${dockDoorHtml('Dock — west of Rack #14')}</div>
            ${runWrap(getRow(14), 'h', 'width:100%; min-height:90px; flex:2 1 0;', 420)}
            <div class="orl-bottomtrailer" style="display:flex; align-items:stretch;">
              <div style="flex:0.287 1 0; min-width:0; display:flex; align-items:stretch; justify-content:center;">${dockDoorHtml('Dock — between Rack #14 and Rack #11', 80)}</div>
              <div class="orl-wall" title="Wall"><div class="orl-wallline"></div></div>
              <div style="flex:1 1 0; min-width:0; display:flex; align-items:stretch; gap:10px; padding:0 10px; justify-content:flex-end;">
                <div style="flex:0 0 140px; display:flex; align-items:stretch; margin-right:60px;">${dockDoorHtml('Dock — under Rack #10')}</div>
                <div style="flex:0 0 140px; display:flex; align-items:stretch; margin-left:20px;">${dockDoorHtml('Dock — under Rack #5')}</div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>`;
  }

  // Freezer plan, from the hand-drawn sketch: Rack #33 alone, a Floor 3 aisle, Rack #32+31
  // back-to-back (shared frame), a Floor 2 aisle, Rack #30 alone — and below that, a
  // Returns / Floor 1 strip separated by a divider.
  function renderOverviewFreezer() {
    // Fixed (non-growing) widths — nothing here stretches to fill leftover row space, so
    // racks stay exactly this size no matter what the floor cells do.
    const floorCell = (label, floorId) => `
      <div class="orl-vaisle orl-vaisle-clickable" onclick="ORL.openFloorEditor('${floorId}')" title="${esc(label)} — click to log pallets stored here" style="flex:0 0 65px; width:65px; min-width:65px; min-height:450px; padding:8px 0;">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel" style="writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px;">${esc(label)}${floorItems(floorId).length ? ` · ${floorItems(floorId).length}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;
    const thinRack = (id) => `
      <div style="flex:0 0 80px; width:80px; min-width:80px; min-height:450px;">${rackRunHtml(getRow(id), 'v', 450)}</div>`;
    const brace = `<div class="orl-pairbrace" title="Shared back-to-back frame"></div>`;
    const stripCell = (label, floorId) => `
      <div class="orl-vaisle orl-vaisle-clickable" onclick="ORL.openFloorEditor('${floorId}')" title="${esc(label)} — click to log pallets stored here" style="flex:1 1 0; min-height:52px; padding:8px 0;">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel" style="writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px;">${esc(label)}${floorItems(floorId).length ? ` · ${floorItems(floorId).length}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;

    // Racks 33/32/31/30 are a fixed 80px and Floor 3/Floor 2 a fixed 65px. The floors
    // must not size off leftover space: the plan is fit-content, and iOS Safari resolves
    // a zero-basis flex item there to zero, collapsing the floor aisles on phones. Each
    // column also carries an explicit width/min-width: Safari measures the plan's
    // fit-content width from those, not from flex-basis, and with flex-basis alone the
    // border came out narrower than the row, leaving Rack #30 outside it.
    // On a phone the plan is wider than the screen and scrolls sideways.
    const mainHtml = thinRack(33)
      + floorCell('Floor 3', 'floor3')
      + thinRack(32) + brace + thinRack(31)
      + floorCell('Floor 2', 'floor2')
      + thinRack(30);

    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll">
        <div class="orl-blueprintbody" style="width:fit-content; min-width:0; margin:0 auto; border:3px solid #2A2925; border-radius:6px; padding:6px; box-sizing:border-box;">
          <div class="orl-mainrow">${mainHtml}</div>
          <div class="orl-haisle">
            <div class="orl-haisleline"></div>
            <div class="orl-haiselabel">Aisle</div>
            <div class="orl-haisleline"></div>
          </div>
          <div class="orl-bottomrow" style="max-width:760px; align-items:stretch; margin-left:auto;">
            <div style="flex:0 0 110px; display:flex; align-items:center; justify-content:flex-start; margin-right:24px;">
              <div style="width:100%; height:32px; box-sizing:border-box; border:2px dashed #A6A398; border-radius:6px; background:#F7F5EF; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:10px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px;" title="Door — next to Returns">Door</div>
            </div>
            <div class="orl-pairgroup">
              <div style="flex:1 1 0; min-width:0; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${stripCell('Returns', 'returns')}</div>
              <div class="orl-pairbrace" title="Divider"></div>
              <div style="flex:1 1 0; min-width:0; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${stripCell('Floor 1', 'floor1')}</div>
            </div>
          </div>
        </div>
        </div>
      </div>`;
  }

  // Fridge 40 plan, from the hand-drawn sketch: Floor #2 (top-left) sits beside Rack #41
  // (wide, top-right). Rack #41 and Rack #40 share a physical frame (the X mark) — Rack #41
  // on top, Rack #40 directly below. Rack #42 (bottom-left) sits under Floor #2, next to the
  // Floor 1 area, which sits under the right half of Rack #41.
  function renderOverviewFridge40() {
    const cell = (label, floorId, flexWeight) => `
      <div class="orl-vaisle orl-vaisle-clickable" onclick="ORL.openFloorEditor('${floorId}')" title="${esc(label)} — click to log pallets stored here" style="flex:${flexWeight} 1 0; min-height:70px; padding:8px 0;">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel" style="writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px;">${esc(label)}${floorItems(floorId).length ? ` · ${floorItems(floorId).length}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;
    const emptyCross = `
      <div style="flex:0.5 1 0; min-width:0; display:flex;">
        <div class="orl-emptycross" style="width:30%; margin-right:auto;" title="Shared frame with Rack #40 below — no storage here"></div>
      </div>`;

    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll" style="overflow-x:auto; overflow-y:visible; width:fit-content; max-width:100%; margin:0 auto;">
        <div class="orl-blueprintbody" style="width:807px; min-width:0; margin-left:-200px;">
          <div style="position:relative; padding:6px 0; box-sizing:border-box; display:flex; flex-direction:column; gap:6px;">
            <div style="position:absolute; left:calc(27% - 12px); right:calc(27% - 6px); top:0; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(27% - 12px); right:calc(27% - 6px); bottom:0; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(27% - 12px); top:0; bottom:0; width:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(73% + 6px); top:0; bottom:0; width:3px; background:#2A2925;"></div>
          <div class="orl-mainrow" style="align-items:stretch;">
            <div style="flex:0.5 1 0; min-width:0; display:flex;">
              <div style="width:30%; margin-left:auto; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${cell('Floor #2', 'floor2', 1)}</div>
            </div>
            <div style="flex:0.3 1 0; min-width:0; min-height:70px;">${rackRunHtml(getRow(41), 'h', 300)}</div>
            ${emptyCross}
          </div>
          <div class="orl-mainrow" style="align-items:stretch;">
            <div style="flex:0.5 1 0; min-width:0; display:flex;"><div style="width:30%; margin-left:auto; min-height:250px;">${rackRunHtml(getRow(42), 'v', 300)}</div></div>
            ${cell('Floor 1', 'floor1', 0.3)}
            <div style="flex:0.5 1 0; min-width:0; display:flex;"><div style="width:30%; margin-right:auto; min-height:250px;">${rackRunHtml(getRow(40), 'v', 300)}</div></div>
          </div>
          <div style="position:absolute; bottom:0; left:50%; transform:translateX(-50%); width:64px; height:28px;">
              <div style="width:100%; height:100%; box-sizing:border-box; border:2px dashed #A6A398; border-radius:6px; background:#F7F5EF; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:9px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px;" title="Door — south exit, off Floor 1">Door</div>
          </div>
          </div>
        </div>
        </div>
      </div>`;
  }


  // Fridge 50 plan, from the hand-drawn sketch — same sizing as Fridge 40: Floor 3
  // (top-left) sits beside Rack #51 (wide, top-center); Floor 2 (top-right) sits over
  // Rack #50 below it (shared frame). Rack #52 (bottom-left) sits next to Floor 1
  // (bottom-center), which sits under Rack #51.
  function renderOverviewFridge50() {
    const cell = (label, floorId, flexWeight) => `
      <div class="orl-vaisle orl-vaisle-clickable" onclick="ORL.openFloorEditor('${floorId}')" title="${esc(label)} — click to log pallets stored here" style="flex:${flexWeight} 1 0; min-height:70px; padding:8px 0;">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel" style="writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px;">${esc(label)}${floorItems(floorId).length ? ` · ${floorItems(floorId).length}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;

    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll" style="overflow-x:auto; overflow-y:visible; width:fit-content; max-width:100%; margin:0 auto;">
        <div class="orl-blueprintbody" style="margin-left:-200px; width:807px; min-width:0;">
          <div style="position:relative; padding:6px 0; box-sizing:border-box; display:flex; flex-direction:column; gap:6px;">
            <div style="position:absolute; left:calc(27% - 12px); right:calc(27% - 6px); top:0; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(27% - 12px); right:calc(27% - 6px); bottom:0; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(27% - 12px); top:0; bottom:0; width:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(73% + 6px); top:0; bottom:0; width:3px; background:#2A2925;"></div>
          <div class="orl-mainrow" style="align-items:stretch;">
            <div style="flex:0.5 1 0; min-width:0; display:flex;">
              <div style="width:30%; margin-left:auto; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${cell('Floor 3', 'floor3', 1)}</div>
            </div>
            <div style="flex:0.3 1 0; min-width:0; min-height:70px;">${rackRunHtml(getRow(51), 'h', 300)}</div>
            <div style="flex:0.5 1 0; min-width:0; display:flex;">
              <div style="width:30%; margin-right:auto; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${cell('Floor 2', 'floor2', 1)}</div>
            </div>
          </div>
          <div class="orl-mainrow" style="align-items:stretch;">
            <div style="flex:0.5 1 0; min-width:0; display:flex;"><div style="width:30%; margin-left:auto; min-height:250px;">${rackRunHtml(getRow(52), 'v', 300)}</div></div>
            ${cell('Floor 1', 'floor1', 0.3)}
            <div style="flex:0.5 1 0; min-width:0; display:flex;"><div style="width:30%; margin-right:auto; min-height:250px;">${rackRunHtml(getRow(50), 'v', 300)}</div></div>
          </div>
          <div style="position:absolute; bottom:0; left:50%; transform:translateX(-50%); width:64px; height:28px;">
              <div style="width:100%; height:100%; box-sizing:border-box; border:2px dashed #A6A398; border-radius:6px; background:#F7F5EF; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:9px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px;" title="Door — south exit, off Floor 1">Door</div>
          </div>
          </div>
        </div>
        </div>
      </div>`;
  }


  // Fridge 60 plan, from the hand-drawn sketch — same sizing as Fridge 40: Floor 2
  // (top-left, small) sits beside Rack #60 (long, spans the top). Below: Rack #62 (tall,
  // full-height, left) sits beside the Floor 1 aisle (spans the full height, with a Door
  // branching off to the far right at the top); the right column stacks Rack #61 (short,
  // wide, top) over Rack #63 (tall, bottom). A second Door sits below Rack #62.
  function renderOverviewFridge60() {
    const cell = (label, floorId, flexWeight) => `
      <div class="orl-vaisle orl-vaisle-clickable" onclick="ORL.openFloorEditor('${floorId}')" title="${esc(label)} — click to log pallets stored here" style="flex:${flexWeight} 1 0; min-height:70px; padding:8px 0;">
        <div class="orl-vaisleline"></div>
        <div class="orl-vaislelabel" style="writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px;">${esc(label)}${floorItems(floorId).length ? ` · ${floorItems(floorId).length}` : ''}</div>
        <div class="orl-vaisleline"></div>
      </div>`;
    const doorBox = title => `
      <div style="width:100%; height:100%; min-height:0; box-sizing:border-box; border:2px dashed #A6A398; border-radius:6px; background:#F7F5EF; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:9px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px; overflow:hidden;" title="${esc(title)}">Door</div>`;

    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll" style="overflow-x:auto; overflow-y:visible; width:fit-content; max-width:100%; margin:0 auto;">
        <div class="orl-blueprintbody" style="display:flex; flex-direction:column; gap:6px; width:807px; min-width:0;">
          <div style="position:relative; display:flex; flex-direction:column; gap:6px; border-radius:0 0 0 6px; padding:6px 0 6px 12px; box-sizing:border-box;">
            <div style="position:absolute; left:6px; top:0; width:66%; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:6px; bottom:0; width:66%; height:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:6px; top:0; bottom:0; width:3px; background:#2A2925;"></div>
            <div style="position:absolute; left:calc(66% + 6px); top:0; bottom:0; width:3px; background:#2A2925;"></div>
          <div class="orl-mainrow" style="align-items:stretch; flex:0 0 auto;">
            <div style="flex:0.22 1 0; min-width:0; display:flex; align-items:stretch; border:2px dotted #C0392B; border-radius:8px; box-sizing:border-box;">${cell('Floor 2', 'floor2', 1)}</div>
            <div style="flex:1.1 1 0; min-width:0; min-height:76px; padding-right:6px; box-sizing:border-box;">${rackRunHtml(getRow(60), 'h', 620)}</div>
            <div style="flex:0.68 1 0; min-width:0;"></div>
          </div>
          <div class="orl-mainrow" style="align-items:stretch; flex:0 0 320px; min-height:0;">
            <div style="flex:0.22 1 0; min-width:0;">${rackRunHtml(getRow(62), 'v', 320)}</div>
            <div style="flex:1.6 1 0; min-width:0; position:relative;">
              <div style="position:absolute; top:0; right:38%; width:64px; height:80px; pointer-events:auto; z-index:2;">${doorBox('Door — east exit, off Floor 1')}</div>
              <div class="orl-vaisle-clickable" onclick="ORL.openFloorEditor('floor1')" title="Floor 1 — click to log pallets stored here"
                   style="position:absolute; inset:0; clip-path:polygon(0 0, 60.35% 0, 60.35% 25%, 18.75% 25%, 18.75% 100%, 0 100%); cursor:pointer;">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%;">
                  <polyline points="60.35,12.5 9.375,12.5 9.375,36" fill="none" stroke="#C0392B" stroke-width="2"
                            stroke-dasharray="2 6" stroke-linecap="round" vector-effect="non-scaling-stroke"></polyline>
                  <polyline points="9.375,53 9.375,100" fill="none" stroke="#C0392B" stroke-width="2"
                            stroke-dasharray="2 6" stroke-linecap="round" vector-effect="non-scaling-stroke"></polyline>
                </svg>
                <div class="orl-vaislelabel" style="position:absolute; left:0; width:18.75%; top:40%; writing-mode:horizontal-tb; letter-spacing:1.5px; font-size:13px; text-align:center;">Floor 1${floorItems('floor1').length ? ` · ${floorItems('floor1').length}` : ''}</div>
              </div>
              <div style="position:absolute; inset:0; display:flex; pointer-events:none;">
                <div style="flex:0 0 18.75%; min-width:0;"></div>
                <div style="flex:1 1 0; min-width:0; display:flex; flex-direction:column; gap:5px;">
                  <div style="display:flex; align-items:stretch; gap:6px; flex:0 0 80px; min-height:0;">
                    <div style="flex:1 1 0; min-width:0;"></div>
                  </div>
                  <div style="flex:0 0 62px; min-height:0; display:flex;"><div style="flex:0 0 51.2%; min-width:0; pointer-events:auto;">${rackRunHtml(getRow(61), 'h', 330)}</div></div>
                  <div style="display:flex; flex:1 1 0; min-height:0;">
                    <div style="flex:0.12 1 0; min-width:0; pointer-events:auto;">${rackRunHtml(getRow(63), 'v', 168)}</div>
                    <div style="flex:0.88 1 0; min-width:0;"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style="position:absolute; bottom:14px; left:16%; width:64px; height:28px; pointer-events:auto; z-index:2;">${doorBox('Door — south exit, off Floor 1')}</div>
          </div>
        </div>
        </div>
      </div>`;
  }


  // New Freezer plan, from the hand-drawn top view: racks #101-#108 hang off the back
  // wall (top) left to right, the aisle runs along the front (bottom). #102|#103,
  // #104|#105 and #106|#107 stand back to back with a wall between them (hatched red,
  // the #104|#105 wall the widest). The door is in the front wall between #103 and
  // #104. Placed in % of the room as drawn; on a phone the plan scrolls sideways.
  // A rack with no layout yet would show as a plain outline, not clickable.
  function renderOverviewNewFreezer() {
    const box = (left, width, height) => `position:absolute; left:${left}%; top:0; width:${width}%; height:${height}%; box-sizing:border-box;`;
    const rack = (id, left, width, height) => getRow(id)
      ? `<div style="${box(left, width, height)}">${rackRunHtml(getRow(id), 'v', 260)}</div>`
      : `<div style="${box(left, width, height)} border:2px dashed #A6A398; border-top:none; border-radius:0 0 4px 4px; background:#FBFAF7; display:flex; align-items:center; justify-content:center;" title="Rack #${id} — locations not set up yet">
          <span style="writing-mode:vertical-rl; font-family:'Barlow Condensed', sans-serif; font-weight:700; font-size:22px; letter-spacing:0.5px; color:#A6A398;">#${id}</span>
        </div>`;
    const wall = (left, width, height) => `
      <div style="${box(left, width, height)} border-left:2px solid #1E3A6B; border-right:2px solid #1E3A6B;
                  background:repeating-linear-gradient(45deg, #C0392B 0 1.5px, transparent 1.5px 9px),
                             repeating-linear-gradient(-45deg, #C0392B 0 1.5px, transparent 1.5px 9px);" title="Wall"></div>`;

    return `
      <div class="orl-warehouse">
        <div class="orl-blueprint-scroll" style="overflow-x:auto; overflow-y:visible;">
        <div class="orl-blueprintbody" style="position:relative; width:100%; min-width:900px; aspect-ratio:1470/635; border:3px solid #2A2925; border-radius:4px; background:#FFFFFF; box-sizing:border-box;">
          ${rack(101, 1.2, 6.6, 67)}
          ${rack(102, 17.3, 6.6, 70)}
          ${wall(23.9, 2.3, 70)}
          ${rack(103, 26.2, 6.6, 71)}
          ${rack(104, 42.2, 6.6, 72)}
          ${wall(48.8, 4.9, 72)}
          ${rack(105, 53.7, 6.6, 71)}
          ${rack(106, 66.3, 6.6, 76)}
          ${wall(72.9, 1.4, 77)}
          ${rack(107, 74.3, 6.6, 78)}
          ${rack(108, 90.8, 8.3, 84)}
          <div style="position:absolute; left:34%; width:6.8%; bottom:-3px; height:28px; box-sizing:border-box; border:2px dashed #A6A398; border-radius:6px 6px 0 0; background:#F7F5EF; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono', monospace; font-weight:700; font-size:9px; color:#6B6A62; text-transform:uppercase; letter-spacing:0.5px;" title="Door — front wall, between #103 and #104">Door</div>
        </div>
        </div>
      </div>`;
  }


  function dockDoorHtml(title, widthPx) {
    const style = widthPx ? ` style="flex:0 0 ${widthPx}px;"` : '';
    return `
      <div class="orl-dock"${style} title="${esc(title)}">
        <div class="orl-dock-panel"></div>
        <div class="orl-docklabel">Dock</div>
      </div>`;
  }

  // Realistic top-view racking run — used only by the Fridge 60 overview. Draws the actual
  // steel: two beam rails, uprights at every column boundary, and one pallet footprint per
  // position (planked + wrapped when stocked, hatched void when empty).
  function rackRunHtml(row, orient, availPx) {
    const layout = RACK_LAYOUT[row.id] || { maxPos: 0, levelsOrder: [], exists: new Set() };
    const maxPos = layout.maxPos;
    const levels = layout.levelsOrder || [];
    const vertical = orient === 'v';
    let groups = COLUMN_GROUPS[row.id] || (function() {
      const per = row.palletsPerColumn || 2, out = [];
      for (let p = 1; p <= maxPos; p += per) {
        const g = [];
        for (let k = p; k < p + per && k <= maxPos; k++) g.push(k);
        out.push(g);
      }
      return out;
    })();
    if (RUN_REVERSED.has(row.id)) groups = groups.map(g => g.slice().reverse()).reverse();
    // A double-deep rack stores 'A-1a' / 'A-1b', so look at every depth suffix.
    const sufs = depthSuffixes(row.id);
    const stocked = pos => levels.some(l => sufs.some(s => layout.exists.has(l + '-' + pos + s) && cellItems(row.id, l + '-' + pos + s).length));
    const depthAt = pos => levels.filter(l => sufs.some(s => layout.exists.has(l + '-' + pos + s))).length;
    const { filled, total } = rackFillStats(row);

    const beam = side => `<div style="position:absolute; ${vertical ? (side === 'a' ? 'left:0;' : 'right:0;') + ' top:0; bottom:0; width:7px;' : (side === 'a' ? 'top:0;' : 'bottom:0;') + ' left:0; right:0; height:7px;'} border-radius:2px; background:linear-gradient(${vertical ? '90deg' : '180deg'}, #EF8A3C 0%, #D9662A 55%, #A94A18 100%); box-shadow:inset 0 0 0 1px rgba(0,0,0,0.18);"></div>`;
    // Steel scales with the space actually available along the run, so short runs stay readable —
    // an upright must never out-weigh the pallet footprints it brackets.
    const uprightCount = groups.length + 1;
    const span = availPx || (vertical ? 320 : 900);
    const fit = (up, mg) => (span - uprightCount * up - maxPos * mg * 2) / Math.max(maxPos, 1);
    let upPx = 9, mgPx = 2;
    if (fit(upPx, mgPx) < 12) { upPx = 5; mgPx = 1; }
    if (fit(upPx, mgPx) < 8) { upPx = 4; mgPx = 0; }
    const showNum = fit(upPx, mgPx) >= 10;
    const upright = `<div style="flex:0 0 ${upPx}px; ${vertical ? 'width:100%; height:' + upPx + 'px;' : 'height:100%; width:' + upPx + 'px;'} border-radius:2px; background:linear-gradient(${vertical ? '180deg' : '90deg'}, #6E6B62 0%, #3B3A35 45%, #2A2925 100%); box-shadow:0 0 0 1px rgba(0,0,0,0.25); z-index:2;"></div>`;
    const inset = vertical ? 'margin:' + mgPx + 'px 9px;' : 'margin:9px ' + mgPx + 'px;';

    let bays = '';
    groups.forEach((g, gi) => {
      if (gi === 0) bays += upright;
      g.forEach(pos => {
        const on = stocked(pos);
        const d = depthAt(pos);
        const fillStyle = 'background:repeating-linear-gradient(45deg, #EAE6DA 0 3px, #F7F5EF 3px 7px); box-shadow:inset 0 0 0 1px #D6D1C2;';
        bays += `<div title="${esc(row.name)} · position ${pos} — ${d} level${d === 1 ? '' : 's'}${on ? ' · stocked' : ' · empty'}" style="flex:1 1 0; min-width:0; min-height:0; ${inset} border-radius:2px; ${fillStyle} display:flex; align-items:center; justify-content:center; overflow:hidden;">${showNum ? '<span style="font-family:\'JetBrains Mono\', monospace; font-size:8px; font-weight:700; color:' + (on ? 'rgba(50,38,20,0.75)' : '#B3AF9F') + ';">' + pos + '</span>' : ''}</div>`;
      });
      bays += upright;
    });

    const badge = `<div style="position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); z-index:3; pointer-events:none; display:flex; ${vertical ? 'flex-direction:column;' : ''} align-items:center; gap:4px; padding:${vertical ? '6px 3px' : '3px 8px'}; border-radius:4px; background:#F5C518; box-shadow:0 1px 4px rgba(0,0,0,0.18);${vertical ? ' writing-mode:vertical-rl;' : ''}">
        <span style="font-family:'Barlow Condensed', sans-serif; font-weight:700; font-size:28px; line-height:1; letter-spacing:0.5px; text-transform:uppercase; color:#1E1E1C; white-space:nowrap;">${esc(String(row.name).replace(/^\s*rack\s*/i, ''))}</span>
        <span style="font-family:'JetBrains Mono', monospace; font-size:14px; font-weight:700; line-height:1; color:#B33A2E; white-space:nowrap;">${filled}/${total}</span>
      </div>`;

    return `
      <div class="orl-rackrun" onclick="ORL.goToRack(${row.id})" title="${esc(row.name)} — ${filled}/${total} pallets stocked. Click to open."
           style="position:relative; box-sizing:border-box; width:100%; height:100%; ${vertical ? 'min-width:44px;' : 'min-height:56px;'} cursor:pointer; padding:${vertical ? '0 1px' : '1px 0'};">
        ${beam('a')}${beam('b')}
        <div style="position:relative; z-index:1; width:100%; height:100%; display:flex; ${vertical ? 'flex-direction:column;' : ''} align-items:stretch;">${bays}</div>
        ${badge}
      </div>`;
  }

  // Wraps a Fridge-60-style realistic rack run in a sized flex container, for reuse across
  // all warehouse overviews (matches the old rackBlockHtml's outer sizing so layouts hold).
  function runWrap(row, orient, style, availPx) {
    return `<div style="box-sizing:border-box; ${style}">${rackRunHtml(row, orient, availPx)}</div>`;
  }

  function rackBlockHtml(row, variant) {
    const { filled, total } = rackFillStats(row);
    const pct = total ? filled / total : 0;
    let ticks = '';
    for (let i = 0; i < 10; i++) ticks += `<span class="${i / 10 < pct ? 'on' : ''}"></span>`;
    const halfStyle = variant === 'halfheight' || variant === 'fitheight' ? ' style="min-height:0; height:100%;"' : '';
    const halfClass = variant === 'halfheight' ? 'orl-rackblock-corner' : variant === 'fitheight' ? 'orl-rackblock-fit' : '';
    const thinClass = variant === 'thin' ? 'orl-thin' : '';
    return `
      <div class="orl-rackblock ${variant === 'cap' ? 'orl-rackblock-cap' : ''} ${variant === 'small' ? 'orl-rackblock-small' : ''} ${variant === 'short' ? 'orl-rackblock-short' : ''} ${variant === 'tall' ? 'orl-rackblock-tall' : ''} ${halfClass} ${thinClass}"${halfStyle} onclick="ORL.goToRack(${row.id})">
        <div class="orl-rackname">${esc(row.name)}</div>
        <div class="orl-rackstat">${variant === 'halfheight' || variant === 'fitheight' ? `${filled}/${total}` : `${filled}/${total} pallets stocked`}</div>
        <div class="orl-rackticks">${ticks}</div>
      </div>`;
  }

  /* ---------------- RACK VISUAL ---------------- */
  function renderRackVisual(row) {
    const layout = RACK_LAYOUT[row.id];
    const positions = layout.maxPos;
    const perCol = row.palletsPerColumn;
    const columnGroups = COLUMN_GROUPS[row.id]
      ? COLUMN_GROUPS[row.id].map(g => g.filter(p => p <= positions)).filter(g => g.length)
      : (function() {
          const out = [];
          for (let start = 1; start <= positions; start += perCol) {
            const g = [];
            for (let p = start; p <= Math.min(start + perCol - 1, positions); p++) g.push(p);
            out.push(g);
          }
          return out;
        })();
    const columns = columnGroups.length;
    const slotHeight = row.id === 16 ? 52 : 64; // Rack #16 is slightly shorter

    let levelsHtml = '';
    layout.levelsOrder.forEach(level => {
      let colsHtml = '<div class="orl-endpost"></div>';
      // Racks 40/42: mirror the whole rack (column order reversed too), so position 1
      // ends up where 10 used to be, 2 where 9 was, etc. Rack 41 only flips within its
      // single column (handled below via colPositions.reverse()).
      const fullyReversed = row.id === 40 || row.id === 42 || row.id === 50 || row.id === 52
        || row.id === 60 || row.id === 61 || row.id === 62 || row.id === 63 || row.id === 15 || row.id === 12 || row.id === 10 || row.id === 30 || row.id === 32;
      const colOrder = [];
      for (let c = 0; c < columns; c++) colOrder.push(c);
      if (fullyReversed) colOrder.reverse();
      colOrder.forEach((c, idx) => {
        if (idx > 0) {
          colsHtml += '<div class="orl-upright"></div>';
        }
        const colPositions = columnGroups[c].slice();
        // Rack #41: positions run right-to-left within each column (1 on the right, 2 on
        // the left) instead of the usual left-to-right order. Racks 40/42 also flip
        // within-column order as part of the full-rack mirror.
        if (row.id === 41 || fullyReversed) colPositions.reverse();
        for (const p of colPositions) {
          if (isDepthLevel(row.id, level)) {
            const depth = rackDepthOf(row.id);
            const suffixes = depthSuffixes(row.id); // front-to-back, e.g. ['a','b'] or ['a','b','c']
            const anyExists = suffixes.some(s => slotExists(row.id, level, p + s));
            if (!anyExists) {
              colsHtml += '<div class="orl-slot-empty"></div>';
              continue;
            }
            let layersHtml = '';
            // Paint rearmost first so the front layer ends up on top in the DOM/visually.
            for (let k = depth - 1; k >= 0; k--) {
              const suf = suffixes[k];
              const code = level + '-' + p + suf;
              const tag = depthTagFor(row.id, suf);
              const full = row.id + '-' + level + '-' + p + (tag !== 'Front' ? suf : '');
              const items = cellItems(row.id, code);
              const badge = items.length ? `<div class="orl-itembadge">${items.length}/${MAX_ITEMS}</div>` : '';
              const inset = depthLayerInset(k, depth);
              const zIndex = depth - k;
              const noteText = tag === 'Front' ? 'front pallet'
                : tag === 'Middle' ? 'middle pallet, behind front (pull front first)'
                : 'rear pallet, behind everything else (pull the others first)';
              const label = tag === 'Front'
                ? `<div class="orl-slotcode">${p}</div>`
                : `<span class="orl-depthtag">${tag === 'Middle' ? 'M' : 'R'}</span>`;
              layersHtml += `
                <div class="orl-depth-layer ${items.length ? 'filled' : ''}${consClass(items)}"
                     style="top:${inset.top}; left:${inset.left}; bottom:${inset.bottom}; right:${inset.right}; z-index:${zIndex};"
                     title="${esc(full)}${items.length ? ' — ' + items.length + ' item(s)' : ' — empty'} — ${noteText}"
                     ${items.length ? 'draggable="true"' : ''}
                     data-slot-row="${row.id}" data-slot-code="${code}"
                     ondragstart="ORL.dragStart(event, ${row.id}, '${code}')"
                     ondragover="ORL.dragOver(event)"
                     ondragenter="ORL.dragEnter(event, this)"
                     ondragleave="ORL.dragLeave(event, this)"
                     ondrop="ORL.dropOn(event, ${row.id}, '${code}')"
                     onclick="ORL.openEditor(${row.id}, '${level}', '${p}${suf}')">
                  ${badge}
                  ${label}
                </div>`;
            }
            colsHtml += `<div class="orl-slot-depth">${layersHtml}</div>`;
            continue;
          }
          if (!slotExists(row.id, level, p)) {
            colsHtml += '<div class="orl-slot-empty"></div>';
            continue;
          }
          const code = level + '-' + p;
          const full = row.id + '-' + level + '-' + p;
          const items = cellItems(row.id, code);
          const badge = items.length ? `<div class="orl-itembadge">${items.length}/${MAX_ITEMS}</div>` : '';
          const dragTitle = items.length ? ' — ' + items.length + ' item(s), drag to move' : ' — empty, drop a pallet here';
          colsHtml += `
            <div class="orl-slot ${items.length ? 'filled' : ''}${consClass(items)}" title="${esc(full)}${dragTitle}"
                 ${items.length ? 'draggable="true"' : ''}
                 data-slot-row="${row.id}" data-slot-code="${code}"
                 ondragstart="ORL.dragStart(event, ${row.id}, '${code}')"
                 ondragover="ORL.dragOver(event)"
                 ondragenter="ORL.dragEnter(event, this)"
                 ondragleave="ORL.dragLeave(event, this)"
                 ondrop="ORL.dropOn(event, ${row.id}, '${code}')"
                 onclick="ORL.openEditor(${row.id}, '${level}', ${p})">
              ${badge}
              <div class="orl-slotcode">${p}</div>
            </div>`;
        }
      });
      colsHtml += '<div class="orl-endpost"></div>';

      levelsHtml += `
        <div class="orl-level"${level === 'B' && layout.levelsOrder.includes('D') ? ` style="--slot-h:${Math.round(slotHeight / 2)}px;"` : ''}>
          <div class="orl-levelbadge">${row.id}-${level}</div>
          <div class="orl-shelfarea">
            <div class="orl-shelfrow">${colsHtml}</div>
            <div class="orl-beam"></div>
          </div>
        </div>`;
    });

    return `
      <div class="orl-rackscroll">
        <div class="orl-rack" style="--slot-h:${slotHeight}px;">
          ${levelsHtml}
          <div class="orl-floor"></div>
        </div>
      </div>
      <div class="orl-legend">
        <span><span class="orl-legenddot" style="background:#FBFAF7;border:1.5px dashed #C7C2B2;"></span> Empty location</span>
        <span><span class="orl-legenddot" style="background:#F1F7F0;border:1.5px solid #6B9E78;"></span> Has items (badge shows count out of ${MAX_ITEMS})</span>
        <span><span class="orl-legenddot" style="background:#FFF3B0;border:1.5px solid #D9A400;"></span> Consignment</span>
        <span><span class="orl-legenddot" style="background:linear-gradient(135deg, #FFF3B0 50%, #F1F7F0 50%);border:1.5px solid #D9A400;"></span> Some consignment</span>
        <span>Click any position to view, edit, or move its pallet</span>
      </div>`;
  }

  /* ---------------- TABLE ---------------- */
  function allItemRows() {
    const out = [];
    state.rows.forEach(row => {
      const d = state.data[row.id] || {};
      Object.keys(d).forEach(code => {
        const [level, pos] = code.split('-');
        const { clean: cleanFull, tag: depthTag, suffix } = depthInfo(row.id, row.id + '-' + level + '-' + pos);
        (d[code] || []).forEach((item, idx) => {
          out.push({
            rowId: row.id, rowName: row.name, level, pos, code,
            full: cleanFull + (depthTag && depthTag !== 'Front' ? suffix : ''),
            itemIndex: idx, sku: item.sku, description: item.description, quantity: boxOf(item), quantityUnit: unitOf(item)
          });
        });
      });
    });
    FLOOR_IDS.forEach(floorId => {
      floorItems(floorId).forEach((item, idx) => {
        out.push({
          isFloor: true, floorId, rowName: 'Floor storage',
          full: CURRENT_WH.floorLabel(floorId),
          itemIndex: idx, sku: item.sku, description: item.description, quantity: boxOf(item), quantityUnit: unitOf(item)
        });
      });
    });
    out.sort((a, b) => a.full.localeCompare(b.full, undefined, { numeric: true }));
    return out;
  }

  function renderTable() {
    const q = state.search.trim().toLowerCase();
    const items = allItemRows();
    let rowsHtml = '';
    items.forEach(it => {
      if (q) {
        const hay = (it.full + ' ' + it.rowName + ' ' + it.sku + ' ' + it.description).toLowerCase();
        if (!hay.includes(q)) return;
      }
      const skuHandler = it.isFloor
        ? `ORL.quickSaveFloorItem('${it.floorId}', ${it.itemIndex}, this.value, null)`
        : `ORL.quickSaveItem(${it.rowId}, '${it.code}', ${it.itemIndex}, this.value, null)`;
      const descHandler = it.isFloor
        ? `ORL.quickSaveFloorItem('${it.floorId}', ${it.itemIndex}, null, this.value)`
        : `ORL.quickSaveItem(${it.rowId}, '${it.code}', ${it.itemIndex}, null, this.value)`;
      const qtyHandler = field => it.isFloor
        ? `ORL.quickSaveFloorItemQty('${it.floorId}', ${it.itemIndex}, '${field}', this.value)`
        : `ORL.quickSaveItemQty(${it.rowId}, '${it.code}', ${it.itemIndex}, '${field}', this.value)`;
      const moveHandler = it.isFloor
        ? `ORL.moveFloorItemFromTable('${it.floorId}', ${it.itemIndex})`
        : `ORL.moveItemFromTable(${it.rowId}, '${it.level}', '${it.pos}', ${it.itemIndex})`;
      rowsHtml += `
        <tr>
          <td class="orl-code">${esc(it.full)}</td>
          <td>${esc(it.rowName)}</td>
          <td><input value="${esc(it.sku)}" placeholder="—" onchange="${skuHandler}"></td>
          <td><input value="${esc(it.description)}" placeholder="—" onchange="${descHandler}"></td>
          <td><input type="number" min="0" inputmode="numeric" style="width:100%; text-align:center;" value="${it.quantity}" onchange="${qtyHandler('quantity')}"></td>
          <td><input type="number" min="0" inputmode="numeric" style="width:100%; text-align:center;" value="${it.quantityUnit}" onchange="${qtyHandler('quantityUnit')}"></td>
          <td style="text-align:center;"><button class="orl-itemmoveicon" onclick="${moveHandler}" title="Move this product to another location" aria-label="Move this product to another location">⇄</button></td>
        </tr>`;
    });
    if (!rowsHtml) rowsHtml = `<tr><td colspan="7" class="orl-emptytag">No items match your search</td></tr>`;

    return `
      <div class="orl-tablebar">
        <input id="orl-rack-search" class="orl-search orl-keepfocus" placeholder="Search location, SKU, or description…" value="${esc(state.search)}"
               oninput="ORL.setSearch(this.value)">
        <div class="orl-tablesummary">${items.length} item(s) stocked across ${state.rows.length} racks in ${esc(CURRENT_WH.name)}</div>
        <div class="orl-configspacer"></div>
        <button class="orl-btn" onclick="ORL.exportCsv()">Export Excel</button>
        <button class="orl-btn orl-danger" onclick="ORL.resetAll()">Reset all data</button>
      </div>
      <div class="orl-table-scroll">
      <table class="orl-table">
        <colgroup>
          <col style="width:100px;">
          <col style="width:90px;">
          <col style="width:90px;">
          <col>
          <col style="width:64px;">
          <col style="width:64px;">
          <col style="width:60px;">
        </colgroup>
        <thead><tr><th>Location</th><th>Rack</th><th>SKU</th><th>Description</th><th>Box</th><th>Unit</th><th></th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      </div>`;
  }

  /* ---------------- MODAL ---------------- */
  function renderModal() {
    if (!state.editing) return '';
    const e = state.editing;
    const row = getRow(e.rowId);
    const { clean: cleanFull, tag: depthTag, suffix } = depthInfo(e.rowId, e.rowId + '-' + e.level + '-' + e.pos);
    const full = cleanFull + (depthTag && depthTag !== 'Front' ? suffix : '');
    const cleanPos = depthInfo(e.rowId, e.pos).clean + (depthTag && depthTag !== 'Front' ? suffix : '');

    let itemsHtml = '';
    e.items.forEach((item, i) => {
      const showItemMove = e.itemMoveIndex === i;
      let itemMoveHtml = '';
      if (showItemMove) {
        const t = e.itemMoveTarget;
        // Rack warehouses and the two fridges — never the fridge this product is already in.
        const whOptionsI = Object.values(WAREHOUSES).filter(w => !(w.fridge && w.id === state.warehouseId))
          .map(w => `<option value="${w.id}" ${w.id === t.whId ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
        const toFridge = !!WAREHOUSES[t.whId].fridge;
        const targetCacheI = whCache[t.whId] || { rows: [] };
        const rowOptionsI = targetCacheI.rows.map(r => `<option value="${r.id}" ${r.id === t.rowId ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
        const targetLayoutI = WAREHOUSES[t.whId].layout;
        const levelsI = (targetLayoutI[t.rowId] && targetLayoutI[t.rowId].levelsOrder) || [];
        const levelOptionsI = levelsI.map(l => `<option value="${l}" ${l === t.level ? 'selected' : ''}>${l}</option>`).join('');
        itemMoveHtml = `
          ${moveAmountHtml(e === state.floorEditing ? 'floor' : 'rack', e, item)}
          <div class="orl-movegrid">
            <div class="orl-movefield">
              <label>Warehouse</label>
              <select onchange="ORL.setItemMoveField('whId', this.value)">${whOptionsI}</select>
            </div>
            ${toFridge ? '' : `<div class="orl-movefield">
              <label>Rack</label>
              <select onchange="ORL.setItemMoveField('rowId', parseInt(this.value))">${rowOptionsI}</select>
            </div>
            <div class="orl-movefield">
              <label>Level</label>
              <select onchange="ORL.setItemMoveField('level', this.value)">${levelOptionsI}</select>
            </div>
            <div class="orl-movefield">
              <label>Position</label>
              <input type="text" value="${esc(String(t.pos))}" placeholder="e.g. 1 or 1a" onchange="ORL.setItemMoveField('pos', this.value.trim())">
            </div>`}
          </div>
          <button class="orl-btn orl-primary" style="width:100%; margin-top:10px;" onclick="ORL.confirmItemMove()">${toFridge ? 'Move into ' + esc(WAREHOUSES[t.whId].name) : 'Move this item here'}</button>
        `;
      }
      itemsHtml += `
        <tr class="orl-itemrow${e.showMissing && isUncounted(item) ? ' orl-uncounted' : ''}">
          <td style="border:1px solid #1E1E1C; border-top:none; padding:6px 8px; vertical-align:middle;">
            <input value="${esc(item.description)}" placeholder="Search the Odoo list…" autocomplete="off"
                   class="orl-cat-input" data-editor="rack" data-index="${i}"
                   onchange="ORL.pickItemField(${i}, 'description', this.value)"
                   style="width:100%; border:none; background:transparent; font-family:'Inter',sans-serif; font-size:13px; color:#1E1E1C; padding:0; outline:none;">
            <input value="${esc(item.sku)}" placeholder="Odoo SKU" autocomplete="off"
                   class="orl-cat-input" data-editor="rack" data-index="${i}"
                   onchange="ORL.pickItemField(${i}, 'sku', this.value)"
                   style="width:100%; border:none; background:transparent; font-family:'JetBrains Mono',monospace; font-size:11px; color:#8A877C; padding:2px 0 0; outline:none;">
            ${itemNoteHtml(item)}
            ${weightTagHtml(item, null)}
          </td>
          ${[['quantity', 'Box', 'orl-boxcol'], ['quantityUnit', 'Unit', 'orl-unitcol']].map(([field, label, cls]) => `
          <td class="orl-qtycol ${cls}" data-label="${label}" style="border:1px solid #1E1E1C; border-top:none; border-left:none; padding:2px 6px; text-align:center; vertical-align:middle;">
            <input type="number" min="0" inputmode="numeric" value="${item[field] != null ? item[field] : ''}" placeholder="0"
                   aria-label="${label} count" class="orl-qty-input" data-editor="rack" data-index="${i}" data-field="${field}"
                   onfocus="ORL.selectQty(this)" onchange="ORL.setItemQty(${i}, this)"
                   style="width:100%; border:none; background:transparent; font-family:'Inter',sans-serif; font-size:28px; font-weight:500; color:#1E1E1C; text-align:center; padding:0; outline:none;">
          </td>`).join('')}
          <td class="orl-actcol" style="border:none; padding:0 0 0 4px; vertical-align:middle; white-space:nowrap;">
            <div class="orl-actgrid">
              ${consTagHtml('rack', item, i)}
              <button class="orl-rowbtn" onclick="ORL.removeItem(${i})"
                    aria-label="Remove this product from the pallet" title="Remove this product from the pallet">✕</button>
              <button class="orl-rowbtn orl-movebtn${showItemMove ? ' active' : ''}" onclick="ORL.toggleItemMove(${i})"
                    aria-label="Move this item to another pallet" title="Move this item to another pallet">⇄</button>
            </div>
          </td>
        </tr>
        ${showItemMove ? `<tr><td colspan="4" style="border:none; padding:10px 0 4px;">${itemMoveHtml}</td></tr>` : ''}`;
    });
    const addBtn = e.items.length < MAX_ITEMS && e.items.length > 0
      ? `<button class="orl-addbtn" onclick="ORL.addItem()">+ Add item (up to ${MAX_ITEMS} per pallet)</button>` : '';

    const whOptions = rackWarehouses().map(w => `<option value="${w.id}" ${w.id === e.moveTarget.whId ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
    const targetCache = whCache[e.moveTarget.whId] || { rows: [] };
    const rowOptions = targetCache.rows.map(r => `<option value="${r.id}" ${r.id === e.moveTarget.rowId ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
    const targetLayout = WAREHOUSES[e.moveTarget.whId].layout;
    const targetLevels = (targetLayout[e.moveTarget.rowId] && targetLayout[e.moveTarget.rowId].levelsOrder) || [];
    const levelOptions = targetLevels.map(l => `<option value="${l}" ${l === e.moveTarget.level ? 'selected' : ''}>${l}</option>`).join('');

    const moveSection = e.showMove ? `
      <div class="orl-movegrid">
        <div class="orl-movefield">
          <label>Warehouse</label>
          <select onchange="ORL.setMoveField('whId', this.value)">${whOptions}</select>
        </div>
        <div class="orl-movefield">
          <label>Rack</label>
          <select onchange="ORL.setMoveField('rowId', parseInt(this.value))">${rowOptions}</select>
        </div>
        <div class="orl-movefield">
          <label>Level</label>
          <select onchange="ORL.setMoveField('level', this.value)">${levelOptions}</select>
        </div>
        <div class="orl-movefield">
          <label>Position</label>
          <input type="text" value="${esc(String(e.moveTarget.pos))}" placeholder="e.g. 1 or 1a" onchange="ORL.setMoveField('pos', this.value.trim())">
        </div>
      </div>
      <button class="orl-btn orl-primary" style="width:100%; margin-top:14px; padding:12px; font-size:14px;" onclick="ORL.confirmMove()">Move / swap pallet here</button>
    ` : '';

    // Neither editor closes on a tap outside. The overlay is the scroll
    // container now, so a stray tap on the dimmed area mid-scroll would throw
    // away everything typed since it opened. Cancel and Save are the way out.
    return `
      <div class="orl-overlay">
        <div class="orl-modal">
          <div class="orl-eyebrow">Pallet #</div>
          <div class="orl-titlerow" style="margin-bottom:14px;">
            <h3 style="font-size:30px; margin:0;">${esc(full)}</h3>
            ${consSwitchHtml('rack', e, 'pallet')}
          </div>

          <table class="orl-itemtable" style="width:100%; border-collapse:collapse; table-layout:fixed;">
            <thead>
              <tr>
                <th style="border:1px solid #1E1E1C; padding:5px 8px; text-align:left; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Description</th>
                <th class="orl-qtycol" style="border:1px solid #1E1E1C; border-left:none; padding:5px 6px; text-align:center; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Box</th>
                <th class="orl-qtycol" style="border:1px solid #1E1E1C; border-left:none; padding:5px 6px; text-align:center; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Unit</th>
                <th class="orl-actcol" style="border:none;"></th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          ${itemsHtml ? '' : `<button class="orl-addbtn" style="margin-top:12px;" onclick="ORL.addItem()">+ Add product</button>`}
          ${addBtn}

          <div class="orl-movesection">
            <button class="orl-movetoggle" onclick="ORL.toggleMove()">${e.showMove ? '▾' : '▸'} Move Full Pallet</button>
            ${moveSection}
          </div>

          <div class="orl-modalbtns">
            <button class="orl-btn" onclick="ORL.closeEditor()">Cancel</button>
            <button class="orl-btn orl-primary" onclick="ORL.submitEditor()"${e.saving ? ' disabled' : ''}>${e.saving ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      </div>`;
  }

  function renderFloorModal() {
    if (!state.floorEditing) return '';
    const e = state.floorEditing;
    const isFridge = !!CURRENT_WH.fridge;
    const addLabel = isFridge ? '+ Add product' : '+ Add pallet';
    // The Fish Fridge also counts LBS, the Meat Fridge KG — nowhere else.
    const weightField = CURRENT_WH.weightField || null;
    const qtyCols = [['quantity', 'Box', 'orl-boxcol'], ['quantityUnit', 'Unit', 'orl-unitcol']]
      .concat(weightField ? [[weightField, CURRENT_WH.weightLabel, 'orl-wtcol']] : []);

    let itemsHtml = '';
    e.items.forEach((item, i) => {
      const showItemMove = e.itemMoveIndex === i;
      let itemMoveHtml = '';
      if (showItemMove) {
        const t = e.itemMoveTarget;
        // Rack warehouses and the two fridges — never the fridge this product is already in.
        const whOptionsI = Object.values(WAREHOUSES).filter(w => !(w.fridge && w.id === state.warehouseId))
          .map(w => `<option value="${w.id}" ${w.id === t.whId ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
        const toFridge = !!WAREHOUSES[t.whId].fridge;
        const targetCacheI = whCache[t.whId] || { rows: [] };
        const rowOptionsI = targetCacheI.rows.map(r => `<option value="${r.id}" ${r.id === t.rowId ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
        const targetLayoutI = WAREHOUSES[t.whId].layout;
        const levelsI = (targetLayoutI[t.rowId] && targetLayoutI[t.rowId].levelsOrder) || [];
        const levelOptionsI = levelsI.map(l => `<option value="${l}" ${l === t.level ? 'selected' : ''}>${l}</option>`).join('');
        itemMoveHtml = `
          ${moveAmountHtml(e === state.floorEditing ? 'floor' : 'rack', e, item)}
          <div class="orl-movegrid">
            <div class="orl-movefield">
              <label>Warehouse</label>
              <select onchange="ORL.setFloorItemMoveField('whId', this.value)">${whOptionsI}</select>
            </div>
            ${toFridge ? '' : `<div class="orl-movefield">
              <label>Rack</label>
              <select onchange="ORL.setFloorItemMoveField('rowId', parseInt(this.value))">${rowOptionsI}</select>
            </div>
            <div class="orl-movefield">
              <label>Level</label>
              <select onchange="ORL.setFloorItemMoveField('level', this.value)">${levelOptionsI}</select>
            </div>
            <div class="orl-movefield">
              <label>Position</label>
              <input type="text" value="${esc(String(t.pos))}" placeholder="e.g. 1 or 1a" onchange="ORL.setFloorItemMoveField('pos', this.value.trim())">
            </div>`}
          </div>
          <button class="orl-btn orl-primary" style="width:100%; margin-top:10px;" onclick="ORL.confirmFloorItemMove()">${toFridge ? 'Move into ' + esc(WAREHOUSES[t.whId].name) : 'Move onto that rack location'}</button>
        `;
      }
      itemsHtml += `
        <tr class="orl-itemrow${e.showMissing && isUncounted(item) ? ' orl-uncounted' : ''}">
          <td style="border:1px solid #1E1E1C; border-top:none; padding:6px 8px; vertical-align:middle;">
            <input value="${esc(item.description)}" placeholder="Search the Odoo list…" autocomplete="off"
                   class="orl-cat-input" data-editor="floor" data-index="${i}"
                   onchange="ORL.pickFloorItemField(${i}, 'description', this.value)"
                   style="width:100%; border:none; background:transparent; font-family:'Inter',sans-serif; font-size:13px; color:#1E1E1C; padding:0; outline:none;">
            <input value="${esc(item.sku)}" placeholder="Odoo SKU" autocomplete="off"
                   class="orl-cat-input" data-editor="floor" data-index="${i}"
                   onchange="ORL.pickFloorItemField(${i}, 'sku', this.value)"
                   style="width:100%; border:none; background:transparent; font-family:'JetBrains Mono',monospace; font-size:11px; color:#8A877C; padding:2px 0 0; outline:none;">
            ${itemNoteHtml(item)}
            ${weightTagHtml(item, weightField)}
          </td>
          ${qtyCols.map(([field, label, cls]) => `
          <td class="orl-qtycol ${cls}" data-label="${label}" style="border:1px solid #1E1E1C; border-top:none; border-left:none; padding:2px 6px; text-align:center; vertical-align:middle;">
            <input ${cls === 'orl-wtcol' ? 'type="text" inputmode="decimal" autocomplete="off"' : 'type="number" min="0" inputmode="numeric"'} value="${item[field] != null ? item[field] : ''}" placeholder="0"
                   aria-label="${label} count" class="orl-qty-input" data-editor="floor" data-index="${i}" data-field="${field}"
                   onfocus="ORL.selectQty(this)" onchange="ORL.setFloorItemQty(${i}, this)"
                   style="width:100%; border:none; background:transparent; font-family:'Inter',sans-serif; font-size:${cls === 'orl-wtcol' ? 20 : 28}px; font-weight:500; color:#1E1E1C; text-align:center; padding:0; outline:none;">
          </td>`).join('')}
          <td class="orl-actcol" style="border:none; padding:0 0 0 4px; vertical-align:middle; white-space:nowrap;">
            <div class="orl-actgrid">
              ${consTagHtml('floor', item, i)}
              <button class="orl-rowbtn" onclick="ORL.removeFloorItem(${i})"
                    aria-label="${isFridge ? 'Remove this product from the fridge' : 'Remove this pallet from floor storage'}" title="${isFridge ? 'Remove this product from the fridge' : 'Remove this pallet from floor storage'}">✕</button>
              <button class="orl-rowbtn orl-movebtn${showItemMove ? ' active' : ''}" onclick="ORL.toggleFloorItemMove(${i})"
                    aria-label="${isFridge ? 'Move this product somewhere else' : 'Move this pallet onto a rack location'}" title="${isFridge ? 'Move this product somewhere else' : 'Move this pallet onto a rack location'}">⇄</button>
            </div>
          </td>
        </tr>
        ${showItemMove ? `<tr><td colspan="${qtyCols.length + 2}" style="border:none; padding:10px 0 4px;">${itemMoveHtml}</td></tr>` : ''}`;
    });

    const addBtn = e.items.length < itemLimit() && e.items.length > 0
      ? `<button class="orl-addbtn" onclick="ORL.addFloorItem()">${addLabel}</button>` : '';

    return `
      <div class="orl-overlay">
        <div class="orl-modal">
          <div class="orl-eyebrow">${isFridge ? 'Fridge' : 'Floor storage'}</div>
          <div class="orl-titlerow" style="margin-bottom:6px;">
            <h3 style="font-size:30px; margin:0;">${esc(CURRENT_WH.floorLabel(e.floorId))}</h3>
            ${consSwitchHtml('floor', e, isFridge ? 'fridge' : 'area')}
          </div>
          <div class="orl-code" style="color:#A6A398; margin-bottom:14px;">${isFridge ? 'One location — every product in this fridge, no racks or pallets' : 'Pallets sitting on the floor in this aisle — no specific rack location'}</div>

          <table class="orl-itemtable${weightField ? ' orl-has-weight' : ''}" style="width:100%; border-collapse:collapse; table-layout:fixed;">
            <thead>
              <tr>
                <th style="border:1px solid #1E1E1C; padding:5px 8px; text-align:left; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Description</th>
                <th class="orl-qtycol" style="border:1px solid #1E1E1C; border-left:none; padding:5px 6px; text-align:center; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Box</th>
                <th class="orl-qtycol" style="border:1px solid #1E1E1C; border-left:none; padding:5px 6px; text-align:center; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">Unit</th>
                ${weightField ? `<th class="orl-qtycol orl-wtcol" style="border:1px solid #1E1E1C; border-left:none; padding:5px 6px; text-align:center; font-family:'Inter',sans-serif; font-size:11px; font-weight:600; color:#1E1E1C;">${esc(CURRENT_WH.weightLabel)}</th>` : ''}
                <th class="orl-actcol" style="border:none;"></th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          ${itemsHtml ? '' : `<button class="orl-addbtn" style="margin-top:12px;" onclick="ORL.addFloorItem()">${addLabel}</button>`}
          ${addBtn}

          <div class="orl-modalbtns">
            <button class="orl-btn" onclick="ORL.closeFloorEditor()">Cancel</button>
            <button class="orl-btn orl-primary" onclick="ORL.submitFloorEditor()"${e.saving ? ' disabled' : ''}>${e.saving ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      </div>`;
  }

  /* ---------------- GLOBAL ITEM INDEX (all warehouses) ---------------- */
  function allItemRowsGlobal() {
    const out = [];
    Object.values(WAREHOUSES).forEach(wh => {
      const cache = whCache[wh.id];
      if (!cache) return;
      cache.rows.forEach(row => {
        const d = cache.data[row.id] || {};
        Object.keys(d).forEach(code => {
          const parts = code.split('-');
          const level = parts[0], pos = parts[1];
          const di = depthInfo(row.id, row.id + '-' + level + '-' + pos);
          (d[code] || []).forEach((item, idx) => out.push({
            whId: wh.id, whName: wh.name, rowId: row.id, rowName: row.name, level, pos, code,
            full: di.clean + (di.tag && di.tag !== 'Front' ? di.suffix : ''), depthTag: di.tag,
            itemIndex: idx, sku: item.sku || '', description: item.description || '',
            quantity: boxOf(item), quantityUnit: unitOf(item), weightLbs: wOf(item.weightLbs), weightKg: wOf(item.weightKg)
          }));
        });
      });
      wh.floorIds.forEach(fid => {
        ((cache.floorData || {})[fid] || []).forEach((item, idx) => out.push({
          whId: wh.id, whName: wh.name, isFloor: true, floorId: fid, rowName: 'Floor storage',
          full: wh.floorLabel(fid), itemIndex: idx, sku: item.sku || '', description: item.description || '',
          quantity: boxOf(item), quantityUnit: unitOf(item), weightLbs: wOf(item.weightLbs), weightKg: wOf(item.weightKg)
        }));
      });
    });
    return out;
  }

  // Rolls the flat placement list up into one entry per distinct item.
  function itemIndexGlobal() {
    const groups = {};
    allItemRowsGlobal().forEach(p => {
      // By SKU only: a product saved with no SKU stays "Not in Odoo" even if an
      // Odoo product with the same name was uploaded later — never merged on a guess.
      const cat = catalogByCode(p.sku);
      const key = cat ? cat.c.toUpperCase() : itemKeyOf(p);
      if (!groups[key]) groups[key] = {
        key, sku: cat ? cat.c : p.sku, description: cat ? cat.d : p.description,
        section: !cat ? 'Not in Odoo' : cat.x ? 'No longer in Odoo list' : '', inCatalog: !!cat, places: [], totalBox: 0, totalUnit: 0, totalLbs: null, totalKg: null
      };
      groups[key].places.push(p);
      groups[key].totalBox += p.quantity;
      groups[key].totalUnit += p.quantityUnit;
      if (p.weightLbs != null) groups[key].totalLbs = wOf((groups[key].totalLbs || 0) + p.weightLbs);
      if (p.weightKg != null) groups[key].totalKg = wOf((groups[key].totalKg || 0) + p.weightKg);
    });
    return groups;
  }

  function globalNav(active) {
    const tab = (id, label, onclick) => `
      <button onclick="${onclick}" style="flex:1 1 0; min-width:0; min-height:46px; padding:9px 6px; border:1px solid ${active === id ? '#B33A2E' : '#DAD6C9'};
              background:${active === id ? '#B33A2E' : '#FFF'}; color:${active === id ? '#FFF7F1' : '#55534C'};
              border-radius:8px; font-family:'Inter',sans-serif; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${label}</button>`;
    return `<div style="display:flex; gap:6px; max-width:1180px; margin:0 auto 18px;">
      ${tab('map', 'Warehouses', 'ORL.showMap()')}
      ${tab('find', 'Find item', 'ORL.goFind()')}
      ${tab('catalog', 'Odoo catalog', 'ORL.goCatalog()')}
      ${tab('audit', 'Activity', 'ORL.goAudit()')}
    </div>`;
  }

  // Sticky banner shown while an item picked from the catalog is waiting to be placed.
  function placingBanner() {
    const p = state.placing;
    if (!p) return '';
    return `<div style="position:sticky; top:0; z-index:30; display:flex; align-items:center; gap:10px; flex-wrap:wrap;
                 background:#FFF3B0; border:1.5px solid #E3B400; border-radius:10px; padding:10px 12px; margin:0 auto 16px; max-width:1180px;">
      <div style="flex:1 1 200px; min-width:0;">
        <div style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:#8A6A00;">Placing item — tap a pallet slot</div>
        <div style="font-family:'Inter',sans-serif; font-size:13.5px; font-weight:600; color:#3B3A35; margin-top:2px;">${esc(p.description || p.sku)}</div>
      </div>
      <button class="orl-btn" style="min-height:40px;" onclick="ORL.cancelPlacing()">Cancel</button>
    </div>`;
  }

  /* ---------------- FIND ITEM ---------------- */
  function renderFind() {
    const q = state.findQuery.trim().toLowerCase();
    const groups = itemIndexGlobal();
    const located = Object.values(groups);
    // Default view lists every located item so the whole shared inventory —
    // everything any user has placed — is visible to everyone at a glance;
    // typing filters that same list (and surfaces catalog items not yet placed).
    const totalPlaced = located.reduce((n, g) => n + g.places.length, 0);

    const cardFor = (g) => {
      const places = g.places.slice().sort((a, b) => a.full.localeCompare(b.full, undefined, { numeric: true }));
      const rows = places.map(p => {
        const go = p.isFloor
          ? `ORL.goToFloor('${p.whId}', '${p.floorId}')`
          : `ORL.goToLocation('${p.whId}', ${p.rowId}, '${p.level}', '${p.pos}')`;
        return `<button onclick="${go}" style="display:flex; align-items:center; gap:10px; width:100%; min-height:52px; text-align:left;
                  background:#FBFAF7; border:1px solid #E4E1D8; border-radius:8px; padding:8px 10px; cursor:pointer;">
          <span style="flex:1 1 auto; min-width:0;">
            <span style="display:block; font-family:'JetBrains Mono',monospace; font-size:15px; font-weight:800; color:#0D0D0C;">${esc(p.full)}</span>
            <span style="display:block; font-size:11.5px; color:#8A877C; margin-top:1px;">${esc(p.whName)}${p.isFloor ? '' : ' · ' + esc(p.rowName)}${p.depthTag && p.depthTag !== 'Front' ? ' · ' + esc(p.depthTag) : ''}</span>
          </span>
          <span style="flex:0 0 auto; font-family:'JetBrains Mono',monospace; font-size:12px; font-weight:700; color:#3F7D4E; background:#EDF5EE; border-radius:6px; padding:4px 8px; white-space:nowrap;">${fmtCount(p.quantity, p.quantityUnit, p.weightLbs, p.weightKg)}</span>
          <span style="flex:0 0 auto; color:#B7B3A5; font-size:16px;">›</span>
        </button>`;
      }).join('');
      return `<div class="orl-warehouse" style="padding:16px; margin-bottom:12px;">
        <div style="font-family:'Inter',sans-serif; font-size:14.5px; font-weight:600; color:#1E1E1C; line-height:1.35;">${esc(g.description)}</div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:5px;">
          <span class="orl-code">${esc(g.sku)}</span>
          ${g.section ? `<span style="font-family:'JetBrains Mono',monospace; font-size:10px; font-weight:700; color:#B07A12; background:#FBF3E2; border-radius:5px; padding:2px 6px;">${esc(g.section)}</span>` : ''}
          <span style="font-size:11.5px; color:#8A877C;">${g.places.length} location${g.places.length === 1 ? '' : 's'} · ${fmtCount(g.totalBox, g.totalUnit, g.totalLbs, g.totalKg)} total</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-top:12px;">${rows}</div>
        <button class="orl-btn" style="width:100%; min-height:44px; margin-top:8px;" onclick="ORL.startPlacing(${jsArg(g.sku)}, ${jsArg(g.description)})">+ Place another pallet</button>
      </div>`;
    };

    let listGroups, unlocated = [], emptyMsg;
    if (!q) {
      listGroups = located.slice().sort((a, b) => a.description.localeCompare(b.description));
      emptyMsg = 'Nothing has been placed in the warehouse yet. Open “Odoo catalog” to give a product its first location.';
    } else {
      listGroups = located.filter(g => (g.sku + ' ' + g.description).toLowerCase().includes(q))
                          .sort((a, b) => a.description.localeCompare(b.description));
      const locatedKeys = {};
      listGroups.forEach(g => locatedKeys[g.key] = 1);
      unlocated = CATALOG.filter(it => !locatedKeys[it.c.toUpperCase()] &&
        (it.c + ' ' + it.d).toLowerCase().includes(q)).slice(0, 40);
      emptyMsg = `Nothing matches “${esc(state.findQuery)}”.`;
    }

    const cards = listGroups.map(cardFor).join('');
    const unCards = unlocated.map(it => `<div class="orl-warehouse" style="padding:14px 16px; margin-bottom:10px; background:#FCFBF8;">
        <div style="font-family:'Inter',sans-serif; font-size:14px; font-weight:600; color:#1E1E1C; line-height:1.35;">${esc(it.d)}</div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:5px;">
          <span class="orl-code">${esc(it.c)}</span>
          <span style="font-size:11.5px; color:#B7B3A5; font-style:italic;">No location saved</span>
        </div>
        <button class="orl-btn" style="width:100%; min-height:44px; margin-top:10px;" onclick="ORL.startPlacing(${jsArg(it.c)}, ${jsArg(it.d)})">Give it a location</button>
      </div>`).join('');

    const summary = `<div style="font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; letter-spacing:0.4px; color:#8A877C; margin-bottom:12px;">${q ? listGroups.length + ' match' + (listGroups.length === 1 ? '' : 'es') : located.length + ' item' + (located.length === 1 ? '' : 's') + ' placed'} · ${totalPlaced} pallet placement${totalPlaced === 1 ? '' : 's'} · one shared inventory, all users</div>`;

    const listBody = (cards || unCards)
      ? cards + (unCards ? `<div style="font-family:'JetBrains Mono',monospace; font-size:10.5px; font-weight:700; letter-spacing:1.2px; text-transform:uppercase; color:#A6A398; margin:18px 0 10px;">In the Odoo list, not yet located</div>` + unCards : '')
      : `<div style="text-align:center; padding:34px 16px; color:#A6A398; font-size:13.5px;">${emptyMsg}</div>`;

    // Spreadsheet view — one row per placed item + its location, across every
    // warehouse, like the rack spreadsheet. Tap a row to jump to that pallet.
    let placements = allItemRowsGlobal().map(p => {
      const cat = catalogByCode(p.sku);
      return { ...p, code: cat ? cat.c : p.sku, desc: cat ? cat.d : p.description };
    });
    if (q) placements = placements.filter(p =>
      (p.code + ' ' + p.desc + ' ' + p.full + ' ' + p.whName + ' ' + (p.rowName || '')).toLowerCase().includes(q));
    placements.sort((a, b) =>
      (a.desc || '').localeCompare(b.desc || '') || a.full.localeCompare(b.full, undefined, { numeric: true }));
    let tableRows = placements.map(p => {
      const go = p.isFloor ? `ORL.goToFloor('${p.whId}', '${p.floorId}')`
                           : `ORL.goToLocation('${p.whId}', ${p.rowId}, '${p.level}', '${p.pos}')`;
      return `<tr onclick="${go}" style="cursor:pointer;">
        <td class="orl-code">${esc(p.code)}</td>
        <td>${esc(p.desc)}</td>
        <td style="font-family:'JetBrains Mono',monospace; font-weight:800; color:#0D0D0C;">${esc(p.full)}</td>
        <td>${esc(p.whName)}${p.isFloor ? '' : ' · ' + esc(p.rowName)}</td>
        <td style="text-align:center;">${p.quantity}</td>
        <td style="text-align:center;">${p.quantityUnit}</td>
      </tr>`;
    }).join('');
    if (!tableRows) tableRows = `<tr><td colspan="6" class="orl-emptytag">${q ? 'No items match your search' : 'Nothing placed yet'}</td></tr>`;
    const tableBody = `<div class="orl-table-scroll"><table class="orl-table" style="min-width:650px;">
      <colgroup><col style="width:120px;"><col><col style="width:96px;"><col style="width:150px;"><col style="width:54px;"><col style="width:54px;"></colgroup>
      <thead><tr><th>SKU</th><th>Description</th><th>Location</th><th>Warehouse</th><th>Box</th><th>Unit</th></tr></thead>
      <tbody>${tableRows}</tbody></table></div>`;

    const isTable = state.findView === 'table';
    const toggle = `<div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:14px;">
      <div class="orl-viewtoggle" style="width:max-content;">
        <button class="${isTable ? '' : 'active'}" onclick="ORL.setFindView('list')">List</button>
        <button class="${isTable ? 'active' : ''}" onclick="ORL.setFindView('table')">Spreadsheet</button>
      </div>
      ${isTable ? `<button class="orl-btn" onclick="ORL.exportFindCsv()">Export Excel</button>` : ''}
    </div>`;

    return `
      <input id="orl-find-search" class="orl-keepfocus" type="search" value="${esc(state.findQuery)}" oninput="ORL.setFindQuery(this.value)" autocomplete="off"
             placeholder="Search all items…"
             style="width:100%; min-height:52px; padding:12px 14px; border:1.5px solid #DAD6C9; border-radius:10px;
                    font-family:'Inter',sans-serif; font-size:16px; background:#FFF; color:#1E1E1C; margin-bottom:14px;">
      ${toggle}
      ${summary}
      ${isTable ? tableBody : listBody}`;
  }

  /* ---------------- ITEM CATALOG ---------------- */
  function renderCatalog() {
    const q = state.catalogQuery.trim().toLowerCase();
    const groups = itemIndexGlobal();
    const byCode = {};
    Object.values(groups).forEach(g => { if (g.sku) byCode[g.sku.toUpperCase()] = g; });

    let list = CATALOG.filter(it => !q || (it.c + ' ' + it.d).toLowerCase().includes(q));
    if (state.catalogFilter === 'located') list = list.filter(it => byCode[it.c.toUpperCase()]);
    if (state.catalogFilter === 'unlocated') list = list.filter(it => !byCode[it.c.toUpperCase()]);

    const locatedCount = CATALOG.filter(it => byCode[it.c.toUpperCase()]).length;
    const shown = list.slice(0, 300);

    const chip = (id, label) => `<button onclick="ORL.setCatalogFilter('${id}')" style="min-height:40px; padding:8px 12px; border-radius:8px; cursor:pointer;
        border:1px solid ${state.catalogFilter === id ? '#B33A2E' : '#DAD6C9'}; background:${state.catalogFilter === id ? '#FBEAE7' : '#FFF'};
        color:${state.catalogFilter === id ? '#B33A2E' : '#55534C'}; font-family:'Inter',sans-serif; font-size:12.5px; font-weight:600;">${label}</button>`;

    const rows = shown.map(it => {
      const g = byCode[it.c.toUpperCase()];
      return `<button onclick="${g ? `ORL.findItem(${jsArg(it.c)})` : `ORL.startPlacing(${jsArg(it.c)}, ${jsArg(it.d)})`}"
              style="display:flex; align-items:center; gap:10px; width:100%; text-align:left; min-height:56px; background:#FFF;
                     border:none; border-bottom:1px solid #EFEDE5; padding:10px 12px; cursor:pointer;">
        <span style="flex:1 1 auto; min-width:0;">
          <span style="display:block; font-family:'Inter',sans-serif; font-size:13.5px; font-weight:500; color:#1E1E1C; line-height:1.3;">${esc(it.d)}</span>
          <span style="display:block; font-family:'JetBrains Mono',monospace; font-size:11px; font-weight:600; color:#8E2A20; margin-top:2px;">${esc(it.c)}</span>
        </span>
        ${g
          ? `<span style="flex:0 0 auto; text-align:right;">
               <span style="display:block; font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:800; color:#0D0D0C;">${esc(g.places[0].full)}${g.places.length > 1 ? ' +' + (g.places.length - 1) : ''}</span>
               <span style="display:block; font-size:10.5px; color:#3F7D4E; font-weight:600; margin-top:1px;">${fmtCount(g.totalBox, g.totalUnit, g.totalLbs, g.totalKg)} on hand</span>
             </span>`
          : `<span style="flex:0 0 auto; font-family:'Inter',sans-serif; font-size:11.5px; font-weight:600; color:#B7B3A5;">Locate →</span>`}
      </button>`;
    }).join('');

    return `
      <input id="orl-catalog-search" class="orl-keepfocus" type="search" value="${esc(state.catalogQuery)}" oninput="ORL.setCatalogQuery(this.value)" autocomplete="off"
             placeholder="Search ${CATALOG.length} items…"
             style="width:100%; min-height:52px; padding:12px 14px; border:1.5px solid #DAD6C9; border-radius:10px;
                    font-family:'Inter',sans-serif; font-size:16px; background:#FFF; color:#1E1E1C; margin-bottom:12px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:12px;">
        ${chip('all', 'All ' + CATALOG.length)}
        ${chip('located', 'Located ' + locatedCount)}
        ${chip('unlocated', 'No location ' + (CATALOG.length - locatedCount))}
        <div style="flex:1 1 auto;"></div>
        <a class="orl-btn" href="/odoo-inventory/upload" style="display:inline-flex; align-items:center; min-height:40px; text-decoration:none;">Upload Odoo list</a>
      </div>
      <div class="orl-warehouse" style="padding:0; overflow:hidden;">
        ${rows || (CATALOG.length
          ? '<div style="padding:30px; text-align:center; color:#A6A398; font-size:13.5px;">No items match.</div>'
          : '<div style="padding:30px; text-align:center; color:#A6A398; font-size:13.5px;">No Odoo list uploaded yet. Use “Upload Odoo list” to load the Odoo SKUs and descriptions.</div>')}
      </div>
      ${list.length > shown.length ? `<div style="text-align:center; padding:12px; color:#A6A398; font-size:12px;">Showing first ${shown.length} of ${list.length} — narrow your search.</div>` : ''}`;
  }

  /* ---------------- ACTIVITY / AUDIT ---------------- */
  function renderAudit() {
    if (!auditLog.length) {
      return `<div class="orl-warehouse" style="text-align:center; padding:38px 20px; color:#8A877C;">
        <div style="font-family:'Barlow Condensed',sans-serif; font-size:22px; font-weight:700; text-transform:uppercase; color:#55534C;">No activity yet</div>
        <div style="font-size:13.5px; margin-top:6px;">Every pallet added, moved, or cleared will be logged here.</div>
      </div>`;
    }
    const rows = auditLog.slice(0, 200).map(e => `
      <div style="display:flex; gap:10px; align-items:flex-start; padding:11px 12px; border-bottom:1px solid #EFEDE5;">
        <span style="flex:0 0 auto; margin-top:2px; font-family:'JetBrains Mono',monospace; font-size:9.5px; font-weight:800; letter-spacing:0.5px;
                     text-transform:uppercase; color:#FFF; background:${auditActionColor(e.a)}; border-radius:5px; padding:3px 6px;">${esc(auditActionLabel(e.a, e))}</span>
        <span style="flex:1 1 auto; min-width:0;">
          <span style="display:block; font-family:'Inter',sans-serif; font-size:13px; font-weight:500; color:#1E1E1C; line-height:1.35;">${esc(e.desc || e.sku || '(pallet)')}</span>
          <span style="display:block; font-family:'JetBrains Mono',monospace; font-size:11px; color:#8A877C; margin-top:2px;">
            ${e.from ? esc(e.from) + ' → ' + esc(e.to || '') : esc(e.loc || '')}${e.wh && e.wh !== e.loc ? ' · ' + esc(e.wh) : ''}${e.qty != null ? ' · ' + fmtCount(e.qty, e.qtyUnit, e.lbs, e.kg) : ''}${e.prevQty != null ? ' (was ' + fmtCount(e.prevQty, e.prevQtyUnit, e.prevLbs, e.prevKg) + ')' : ''}
          </span>
        </span>
        <span style="flex:0 0 auto; text-align:right;">
          <span style="display:block; font-size:11px; color:#A6A398;">${esc(timeAgo(e.t))}</span>
          <span style="display:block; font-size:10.5px; font-weight:600; color:#8A877C; margin-top:1px;">${esc(e.u || '')}</span>
        </span>
      </div>`).join('');
    return `<div class="orl-warehouse" style="padding:0; overflow:hidden;">${rows}</div>`;
  }

  // Reflect a catalog auto-fill back into a single item row WITHOUT rebuilding
  // the modal. The full render() that used to run here replaced the DOM under the
  // user's finger: it dropped focus (so the keyboard shut after every pick),
  // reset the modal scroll position to the top, and swallowed taps on the row's
  // own move/remove buttons — the blur-driven change fired first and destroyed
  // the button before its click could land.
  function patchItemRow(editor, i, it) {
    const inputs = root.querySelectorAll(
      '.orl-cat-input[data-editor="' + editor + '"][data-index="' + i + '"]');
    if (inputs.length < 2) { render(); return; }
    const desc = inputs[0], sku = inputs[1];
    if (desc.value !== (it.description || '')) desc.value = it.description || '';
    if (sku.value !== (it.sku || '')) sku.value = it.sku || '';
    const cell = desc.parentElement;
    if (!cell) return;
    // Flags a row that will be saved as something other than an Odoo SKU
    // (typed text → "Not in Odoo", no SKU) or can't be saved at all (a SKU the
    // list doesn't have) — worth seeing before Save, since a half-typed
    // "rice pa" left in the box would otherwise become a product of its own.
    const warn = cell.querySelector('.orl-notincat');
    const note = STATUS_NOTE[itemStatus(it)];
    if (!note) { if (warn) cell.removeChild(warn); return; }
    const d = warn || cell.appendChild(document.createElement('div'));
    d.className = 'orl-notincat' + (note.bad ? ' orl-note-bad' : '');
    d.innerHTML = dkHtml(noteInnerHtml(note));
  }

  // One edit to a row's code or description, shared by the change handlers and
  // commitEditorInputs().
  function applyItemField(it, field, value) {
    value = String(value == null ? '' : value);
    it[field] = value;
    let cat = null;
    if (field === 'sku') {
      // Clearing the item code clears its description too.
      if (!value.trim()) it.description = '';
      cat = catalogByCode(value);
    } else {
      const v = value.trim();
      const cur = catalogByCode(it.sku);
      if (cur && cur.d.toUpperCase() === v.toUpperCase()) {
        cat = cur; // same product — never re-resolve to another code with that name
      } else {
        cat = catalogByDesc(v) || catalogByCode(v);
        // The description now names something else, so the old catalog code no
        // longer belongs to it. Keeping it would save one product's code under
        // another product's name.
        if (!cat && v && cur) it.sku = '';
      }
    }
    if (cat) { it.sku = cat.c; it.description = cat.d; }
  }

  // Pull whatever is typed in an open editor into its state before anything
  // rebuilds or saves it. A value only reaches state on `change`, which fires on
  // blur — and tapping a button does not reliably blur the field on a phone, so
  // "type 12 → tap Save / + Add item" could save or redraw the old value.
  function commitEditorInputs() {
    [['rack', state.editing], ['floor', state.floorEditing]].forEach(([editor, ed]) => {
      if (!ed) return;
      ed.items.forEach((it, i) => {
        const sel = '[data-editor="' + editor + '"][data-index="' + i + '"]';
        const cat = root.querySelectorAll('.orl-cat-input' + sel);
        if (cat.length >= 2) {
          if (cat[0].value !== (it.description || '')) applyItemField(it, 'description', cat[0].value);
          if (cat[1].value !== (it.sku || '')) applyItemField(it, 'sku', cat[1].value);
        }
        root.querySelectorAll('.orl-qty-input' + sel).forEach(q => {
          const field = q.getAttribute('data-field');
          if (field === 'quantity' || field === 'quantityUnit') it[field] = parseCount(q.value);
          else if (field === 'weightLbs' || field === 'weightKg') it[field] = parseWeight(q.value);
        });
      });
      commitMoveAmount(editor, ed);
    });
  }

  function focusItemField(editor, i) {
    const el = root.querySelector('.orl-cat-input[data-editor="' + editor + '"][data-index="' + i + '"]');
    if (el) el.focus();
  }
  function focusQty(editor, i) {
    const el = root.querySelector('.orl-qty-input[data-editor="' + editor + '"][data-index="' + i + '"][data-field="quantity"]');
    if (!el) return;
    el.focus();
    try { el.select(); } catch (e) {}
  }
  // One box/unit field edited. Empty stays empty (null), anything else is a
  // whole number >= 0 written straight back, so the screen shows what saves.
  function setCount(ed, i, el) {
    const it = ed && ed.items[i];
    const field = el.getAttribute('data-field');
    const isW = field === 'weightLbs' || field === 'weightKg';
    if (!it || (field !== 'quantity' && field !== 'quantityUnit' && !isW)) return;
    const n = isW ? parseWeight(el.value) : parseCount(el.value);
    it[field] = n;
    const shown = n == null ? '' : String(n);
    if (el.value !== shown) el.value = shown;
    if (!isUncounted(it)) { const tr = el.closest('tr'); if (tr) tr.classList.remove('orl-uncounted'); }
    if (i === ed.itemMoveIndex) syncMoveAmount(ed === state.floorEditing ? 'floor' : 'rack', ed);
  }

  // Save/move guard: a product with neither a box nor a unit count is refused
  // and its count boxes outlined — never silently stored as a made-up number.
  function refuseUncounted(editor, ed) {
    const bad = [];
    ed.items.forEach((it, i) => { if (isUncounted(it)) bad.push(i); });
    if (!bad.length) return false;
    ed.showMissing = true;
    bad.forEach(i => {
      const q = root.querySelector('.orl-qty-input[data-editor="' + editor + '"][data-index="' + i + '"]');
      const tr = q && q.closest('tr');
      if (tr) tr.classList.add('orl-uncounted');
    });
    const wl = editor === 'floor' && CURRENT_WH.weightLabel;
    showFlash('Enter a box' + (wl ? ', unit or ' + wl : ' or unit') + ' count for the highlighted product' + (bad.length > 1 ? 's' : '') + '.');
    focusQty(editor, bad[0]);
    return true;
  }
  // Every save/move guard in the Odoo copy: the count check above, then the
  // Odoo rules — no SKU outside the Odoo list, no product twice on a pallet.
  function refuseInvalid(editor, ed) {
    if (refuseUncounted(editor, ed)) return true;
    const reason = invalidReason(ed.items);
    if (!reason) return false;
    showFlash(reason);
    return true;
  }

  function downloadExport(query) {
    const a = document.createElement('a');
    a.href = '/api/exports/odoo-inventory' + query;
    a.rel = 'noopener';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  function markSaving(ed, on) {
    ed.saving = on;
    const btn = root.querySelector('.orl-modalbtns .orl-primary');
    if (btn) { btn.disabled = on; btn.textContent = on ? 'Saving…' : 'Save'; }
  }

  /* ---------------- MOVE A PRODUCT INTO A FRIDGE ---------------- */
  // From the open pallet editor ('rack') or floor/fridge editor ('floor'):
  // the whole line or part of it goes onto the fridge's one list. Same rules
  // as a move onto a pallet — the product may not already be in that fridge —
  // and both sides are saved together (persistMove).
  async function moveIntoFridge(kind, e, i, item, amt) {
    const t = e.itemMoveTarget;
    const fridge = WAREHOUSES[t.whId];
    if (kind === 'floor' && t.whId === state.warehouseId) { showFlash('This product is already in ' + fridge.name + '.'); return; }
    if (!whCache[t.whId]) await loadWarehouseData(t.whId);
    const cache = whCache[t.whId];
    const existing = (cache.floorData && cache.floorData[FRIDGE_SPOT]) || [];
    if (existing.some(x => productKey(x) === productKey(item))) {
      showFlash(fridge.name + ' already has ' + (item.description || item.sku) + ' — open it and add to its count instead.');
      return;
    }
    const moved = movedPart(item, amt);
    if (amt.full) e.items.splice(i, 1);
    else leaveRest(e.items[i], item, amt);
    const remaining = e.items.filter(it => it.sku.trim() || it.description.trim()).map(savedRow);
    let source, from;
    if (kind === 'rack') {
      const srcCode = e.level + '-' + e.pos;
      setCellItems(e.rowId, srcCode, remaining);
      source = cellPayload(state.warehouseId, e.rowId, srcCode);
      from = fullLoc(e.rowId, e.level, e.pos);
    } else {
      setFloorItems(e.floorId, remaining);
      source = floorPayload(state.warehouseId, e.floorId);
      from = CURRENT_WH.floorLabel(e.floorId);
    }
    cache.floorData = cache.floorData || {};
    cache.floorData[FRIDGE_SPOT] = [...existing, moved];
    logAudit('moved', {
      sku: item.sku, desc: item.description, qty: moved.quantity, qtyUnit: moved.quantityUnit, wh: CURRENT_WH.name,
      from, to: fridge.name
    });
    if (!(await persistMove(floorPayload(t.whId, FRIDGE_SPOT), source))) {
      if (kind === 'rack') state.editing = null; else state.floorEditing = null;
      render();
      return;
    }
    e.itemMoveIndex = null;
    e.itemMoveAmount = {};
    render();
    showFlash('Moved ' + fmtCount(amt.box, amt.unit, amt.lbs, amt.kg) + ' to ' + fridge.name + '.' +
      (amt.full ? '' : ' ' + fmtCount(item.quantity - amt.box, item.quantityUnit - amt.unit, amt.lbs == null ? null : wOf(item.weightLbs - amt.lbs), amt.kg == null ? null : wOf(item.weightKg - amt.kg)) + ' left here.'));
  }

  /* ---------------- MOVE A WHOLE PALLET (mouse drag and finger drag) ---------------- */
  // Onto an EMPTY slot only, like the mouse drag always did. Both slots are
  // saved together (persistMove); if that fails the screen is re-read from
  // the server, so it shows the pallet where it really is.
  async function movePallet(srcRowId, srcCode, targetRowId, targetCode) {
    if (srcRowId === targetRowId && srcCode === targetCode) return false; // dropped on itself
    const targetItems = cellItems(targetRowId, targetCode);
    if (targetItems.length) {
      showFlash('Cannot do this — ' + targetRowId + '-' + targetCode + ' already has a pallet.');
      return false;
    }
    const srcItems = cellItems(srcRowId, srcCode);
    if (!srcItems.length) return false;
    const srcParts = srcCode.split('-'), tgtParts = targetCode.split('-');
    const from = fullLoc(srcRowId, srcParts[0], srcParts[1]), to = fullLoc(targetRowId, tgtParts[0], tgtParts[1]);
    setCellItems(targetRowId, targetCode, srcItems);
    setCellItems(srcRowId, srcCode, []);
    render();
    const wh = state.warehouseId;
    if (!(await persistMove(cellPayload(wh, targetRowId, targetCode), cellPayload(wh, srcRowId, srcCode)))) {
      render();
      return false;
    }
    srcItems.forEach(it => logAudit('moved', {
      sku: it.sku, desc: it.description, qty: it.quantity, qtyUnit: it.quantityUnit, wh: CURRENT_WH.name, from, to
    }));
    render();
    showFlash('Moved ' + from + ' to ' + to + '.');
    return true;
  }

  /* ---------------- FINGER DRAG (phones and tablets) ----------------
     Like moving an app on an iPhone home screen: hold a pallet still for about
     half a second, it lifts and jiggles, then drag it onto an empty slot and let
     go. Moving the finger before then is an ordinary scroll, and a quick tap
     still opens the pallet. The mouse keeps its own HTML5 drag. */
  const HOLD_MS = 450;     // how long to hold before the pallet lifts
  const HOLD_SLOP = 10;    // px the finger may wander while holding
  const EDGE = 44;         // px from a screen edge that scrolls while dragging
  let touchDrag = null;    // { el, rowId, code, x, y, timer, active, ghost, target, raf }
  let swallowClickUntil = 0;

  function slotAt(x, y) {
    const hit = document.elementFromPoint(x, y);
    const el = hit && hit.closest ? hit.closest('[data-slot-row]') : null;
    return el && root.contains(el) ? el : null;
  }
  function setDropTarget(el) {
    const d = touchDrag;
    const next = el && el !== d.el ? el : null;
    if (d.target === next) return;
    if (d.target) d.target.classList.remove('orl-drop-ok', 'orl-drop-bad');
    d.target = next;
    if (next) next.classList.add(next.classList.contains('filled') ? 'orl-drop-bad' : 'orl-drop-ok');
  }
  function placeGhost() {
    const d = touchDrag;
    d.ghost.style.left = (d.x - d.w / 2) + 'px';
    d.ghost.style.top = (d.y - d.h * 0.75) + 'px';
  }
  // Near a screen edge the page (or the rack's own sideways scroller) keeps
  // scrolling, so a slot that is off screen can still be reached.
  function edgeScroll() {
    const d = touchDrag;
    if (!d || !d.active) return;
    const v = acViewport();
    let dy = 0, dx = 0;
    if (d.y < v.top + EDGE) dy = -10; else if (d.y > v.bottom - EDGE) dy = 10;
    if (d.x < v.left + EDGE) dx = -10; else if (d.x > v.right - EDGE) dx = 10;
    if (dy) window.scrollBy(0, dy);
    if (dx) { const sc = d.el.closest('.orl-rackscroll'); if (sc) sc.scrollLeft += dx; }
    if (dx || dy) setDropTarget(slotAt(d.x, d.y));
    d.raf = requestAnimationFrame(edgeScroll);
  }
  function liftPallet() {
    const d = touchDrag;
    if (!d || !d.el.isConnected) { endTouchDrag(); return; }
    d.active = true;
    isDragging = true; // live refresh waits until the pallet is put down
    const r = d.el.getBoundingClientRect();
    d.w = r.width; d.h = r.height;
    const ghost = d.el.cloneNode(true);
    ghost.removeAttribute('onclick');
    ghost.removeAttribute('data-slot-row');
    ghost.className = d.el.className + ' orl-touchghost';
    ghost.style.cssText = 'position:fixed; margin:0; width:' + r.width + 'px; height:' + r.height + 'px; top:0; left:0; right:auto; bottom:auto; z-index:200; pointer-events:none;';
    ghost.classList.add('orl-jiggle');
    // The clone carries the slot's styles, but not the rack's --slot-h.
    ghost.style.setProperty('--slot-h', r.height + 'px');
    document.body.appendChild(ghost);
    d.ghost = ghost;
    d.el.classList.add('orl-lifted');
    placeGhost();
    try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) {}
    d.raf = requestAnimationFrame(edgeScroll);
  }
  function endTouchDrag() {
    const d = touchDrag;
    touchDrag = null;
    if (!d) return;
    clearTimeout(d.timer);
    if (d.raf) cancelAnimationFrame(d.raf);
    if (d.ghost) d.ghost.remove();
    if (d.el) d.el.classList.remove('orl-lifted');
    if (d.target) d.target.classList.remove('orl-drop-ok', 'orl-drop-bad');
    if (d.active) isDragging = false;
  }
  function setupTouchDrag() {
    root.addEventListener('touchstart', (e) => {
      if (touchDrag) endTouchDrag();
      if (e.touches.length !== 1 || state.editing || state.floorEditing || state.placing) return;
      const el = e.target.closest ? e.target.closest('[data-slot-row].filled') : null;
      if (!el) return;
      const t = e.touches[0];
      touchDrag = { el, rowId: parseInt(el.getAttribute('data-slot-row'), 10), code: el.getAttribute('data-slot-code'),
                    x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, active: false, target: null };
      touchDrag.timer = setTimeout(liftPallet, HOLD_MS);
    }, { passive: true });
    root.addEventListener('touchmove', (e) => {
      const d = touchDrag;
      if (!d) return;
      const t = e.touches[0];
      d.x = t.clientX; d.y = t.clientY;
      if (!d.active) {
        // Moving before the pallet lifted is a scroll, not a drag.
        if (Math.abs(d.x - d.x0) > HOLD_SLOP || Math.abs(d.y - d.y0) > HOLD_SLOP) endTouchDrag();
        return;
      }
      e.preventDefault(); // the page must not scroll under a lifted pallet
      placeGhost();
      setDropTarget(slotAt(d.x, d.y));
    }, { passive: false });
    root.addEventListener('touchend', (e) => {
      const d = touchDrag;
      if (!d) return;
      if (!d.active) { endTouchDrag(); return; } // a quick tap: the click opens the pallet as usual
      e.preventDefault();
      swallowClickUntil = Date.now() + 500; // lifting the finger after a drag must not open a pallet
      const target = d.target;
      endTouchDrag();
      if (target) movePallet(d.rowId, d.code, parseInt(target.getAttribute('data-slot-row'), 10), target.getAttribute('data-slot-code'));
    }, { passive: false });
    root.addEventListener('touchcancel', endTouchDrag);
    root.addEventListener('click', (e) => {
      if (Date.now() < swallowClickUntil) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    // A long press must not open the phone's copy/share menu over the rack.
    root.addEventListener('contextmenu', (e) => {
      if (e.target.closest && e.target.closest('[data-slot-row]')) e.preventDefault();
    });
  }

  /* ---------------- MAIN RENDER ---------------- */
  // render() rebuilds the whole screen, which drops focus from a search box the
  // user is typing in (so only one letter registers). This wraps render() and
  // restores focus + caret to the same search input afterwards.
  function renderKeepingFocus() {
    const active = document.activeElement;
    const keep = active && active.classList && active.classList.contains('orl-keepfocus');
    const id = keep ? active.id : null;
    const caret = keep && active.selectionStart != null ? active.selectionStart : null;
    render();
    if (id) {
      const el = root.querySelector('#' + id);
      if (el) {
        el.focus();
        const pos = caret != null ? caret : el.value.length;
        try { el.setSelectionRange(pos, pos); } catch (e) {}
      }
    }
  }

  // The editor object that the overlay currently on screen was drawn for.
  let renderedEditor = null;
  function render() {
    if (!state.ready) return;
    // Re-measure before painting: an overlay sized off a stale value sits
    // slightly wrong, and a missed resize event is cheap to recover from here.
    syncViewportVars();
    // A redraw of the SAME open editor (add/remove a row, open a mover) keeps
    // its scroll position. It used to snap back to the top, so on a full pallet
    // "+ Add item" put the new row out of sight at the bottom.
    const openEd = state.editing || state.floorEditing || null;
    const prevOverlay = root.querySelector('.orl-overlay');
    const keepScroll = openEd && openEd === renderedEditor && prevOverlay ? prevOverlay.scrollTop : null;
    // The rebuild replaces the field the suggestion list belongs to.
    if (acInput) acHide();
    renderScreen();
    renderedEditor = openEd;
    if (keepScroll != null) {
      const ov = root.querySelector('.orl-overlay');
      if (ov) ov.scrollTop = keepScroll;
    }
  }
  function renderScreen() {

    if (state.screen === 'find' || state.screen === 'catalog' || state.screen === 'audit') {
      const titles = { find: 'Find an item', catalog: 'Odoo catalog', audit: 'Activity log' };
      root.innerHTML = dkHtml(`
        ${placingBanner()}
        <div class="orl-top">
          <div>
            <div class="orl-eyebrow">Odoo Inventory</div>
            <h1>${titles[state.screen]}</h1>
          </div>
        </div>
        ${globalNav(state.screen)}
        <div class="orl-wrap">${state.screen === 'find' ? renderFind() : state.screen === 'catalog' ? renderCatalog() : renderAudit()}</div>
        ${state.flash ? `<div class="orl-flash">${esc(state.flash)}</div>` : ''}
      `);
      return;
    }

    if (state.screen === 'dashboard') {
      root.innerHTML = dkHtml(`
        <div class="orl-top">
          <div>
            <div class="orl-eyebrow">Odoo Inventory</div>
            <h1>Warehouses</h1>
          </div>
          <button class="orl-backbtn" onclick="ORL.showMap()">← Back to warehouse view</button>
        </div>
        ${globalNav('')}
        <div class="orl-wrap">${renderDashboard()}</div>
        ${state.flash ? `<div class="orl-flash">${esc(state.flash)}</div>` : ''}
      `);
      return;
    }

    if (state.screen === 'fridge') {
      if (!state.floorEditing) { state.screen = 'map'; state.warehouseId = null; renderScreen(); return; }
      root.innerHTML = dkHtml(`
        <div class="orl-top">
          <div>
            <div class="orl-eyebrow">Odoo Inventory</div>
            <h1>${esc(CURRENT_WH.name)}</h1>
          </div>
          <button class="orl-backbtn" onclick="ORL.closeFloorEditor()">← Back to warehouse view</button>
        </div>
        ${globalNav('map')}
        ${renderFloorModal()}
        ${state.flash ? `<div class="orl-flash">${esc(state.flash)}</div>` : ''}
      `);
      return;
    }

    if (state.screen === 'map') {
      root.innerHTML = dkHtml(`
        ${placingBanner()}
        <div class="orl-top">
          <div>
            <div class="orl-eyebrow">Odoo Inventory</div>
            <h1>Warehouse view</h1>
          </div>
          <button class="orl-backbtn" onclick="ORL.goDashboard()">Warehouse list →</button>
        </div>
        ${globalNav('map')}
        <div class="orl-wrap">${renderWarehouseMap()}</div>
        ${state.flash ? `<div class="orl-flash">${esc(state.flash)}</div>` : ''}
      `);
      return;
    }

    let navExtra = '';
    if (state.screen === 'rack') {
      navExtra += `<button class="orl-backbtn" onclick="ORL.goOverview()">← Back to ${esc(CURRENT_WH.name)}</button>`;
    }
    navExtra += `<button class="orl-backbtn" onclick="ORL.showMap()">← Back to warehouse view</button>`;
    let pageTitle = 'Rack locator';

    let body = '';
    if (state.screen === 'overview') {
      body = CURRENT_WH.id === 'freezer' ? renderOverviewFreezer()
        : CURRENT_WH.id === 'fridge40' ? renderOverviewFridge40()
        : CURRENT_WH.id === 'fridge50' ? renderOverviewFridge50()
        : CURRENT_WH.id === 'fridge60' ? renderOverviewFridge60()
        : CURRENT_WH.id === 'newfreezer' ? renderOverviewNewFreezer()
        : renderOverviewDry();
    } else if (state.screen === 'rack') {
      const activeRow = getRow(state.activeRowId) || state.rows[0];
      pageTitle = activeRow.name;
      const activeLayout = RACK_LAYOUT[activeRow.id];
      const tabsHtml = state.rows.map(r => `
        <button class="orl-rowtab ${r.id === activeRow.id ? 'active' : ''}" onclick="ORL.setActiveRow(${r.id})">${esc(r.name)}</button>
      `).join('');
      const configHtml = `
        <div class="orl-config">
          <span class="orl-configlabel">Columns</span>
          <span class="orl-configvalue">1–${activeLayout.maxPos}</span>
          <span class="orl-configlabel">Levels</span>
          <span class="orl-configvalue">${activeLayout.levelsOrder.slice().reverse().join(', ')}</span>
          <span class="orl-configlabel">Pallets per column</span>
          <label><input type="number" min="1" max="4" value="${activeRow.palletsPerColumn}"
                 onchange="ORL.updateField(${activeRow.id}, 'palletsPerColumn', parseInt(this.value)||1)"></label>
          <div class="orl-configspacer"></div>
        </div>`;
      body = `
        <div class="orl-rowtabs">${tabsHtml}</div>
        ${configHtml}
        ${renderRackVisual(activeRow)}
      `;
    } else if (state.screen === 'table') {
      body = renderTable();
    }

    root.innerHTML = dkHtml(`
      ${placingBanner()}
      <div class="orl-top">
        <div>
          <div class="orl-eyebrow">Odoo Inventory · ${esc(CURRENT_WH.name)}</div>
          <h1>${state.screen === 'overview' ? CURRENT_WH.name + ' overview' : esc(pageTitle)}</h1>
        </div>
        <div class="orl-navbtns">
          ${navExtra}
          <button class="orl-backbtn" onclick="ORL.goFind()">Find an item</button>
          <div class="orl-viewtoggle">
            <button class="${state.screen === 'overview' || state.screen === 'rack' ? 'active' : ''}" onclick="ORL.goOverview()">Rack view</button>
            <button class="${state.screen === 'table' ? 'active' : ''}" onclick="ORL.setScreen('table')">Spreadsheet view</button>
          </div>
        </div>
      </div>
      <div class="orl-wrap">${body}</div>
      ${renderModal()}
      ${renderFloorModal()}
      ${state.flash ? `<div class="orl-flash">${esc(state.flash)}</div>` : ''}
    `);
  }

  function renderDashboard() {
    const cards = rackWarehouses().map(wh => {
      const cache = whCache[wh.id] || { rows: [], data: {}, floorData: {} };
      let filled = 0, total = 0;
      cache.rows.forEach(row => {
        const l = wh.layout[row.id];
        total += l ? l.exists.size : 0;
        const d = cache.data[row.id] || {};
        Object.keys(d).forEach(code => { if (d[code] && d[code].length) filled++; });
      });
      let floorCount = 0;
      wh.floorIds.forEach(fid => { floorCount += (cache.floorData[fid] || []).length; });
      return `
        <div class="orl-whcard" onclick="ORL.enterWarehouse('${wh.id}')">
          <div class="orl-whname">${esc(wh.name)}</div>
          <div class="orl-whstat">${filled}/${total} pallets stocked</div>
          <div class="orl-whstat">${floorCount} pallet(s) on floor storage</div>
          <div class="orl-whracks">${wh.rackIds.length} rack${wh.rackIds.length === 1 ? '' : 's'}</div>
        </div>`;
    }).join('');
    return `<div class="orl-whgrid">${cards}</div>`;
  }

  // Warehouse view: a birds-eye map of the whole site, from the hand-drawn sketch — five
  // buildings left to right (Fridge 60, Fridge 50, Fridge 40, Dry Produce flanked by two
  // hatched racking/dock-strip walls, Freezer 30), with Dock markers along the front.
  function renderWarehouseMap() {
    const building = (id, name, sub, leftPct, topPct, wPct, hPct, clip, labelTopPct) => {
      const clipCss = clip ? clip.split(',').map(p => p.trim().split(/\s+/).map(v => parseFloat(v) + '%').join(' ')).join(', ') : '';
      const shape = clip ? `
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute; inset:0; width:100%; height:100%; overflow:visible; pointer-events:none;">
          <polygon points="${clip.split(',').map(p => p.trim().split(/\s+/).map(v => parseFloat(v)).join(',')).join(' ')}"
                   fill="#F6F2E9" stroke="#1E3A6B" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="miter"></polygon>
        </svg>` : '';
      return `
      <div style="position:absolute; left:${leftPct}%; top:${topPct}%; width:${wPct}%; height:${hPct}%; box-sizing:border-box;
                  ${clip ? '' : 'cursor:pointer; background:linear-gradient(180deg, #FBFAF7 0%, #F3EFE6 100%); border:3px solid #1E3A6B; border-radius:4px; transition:background 0.1s ease;'}"
           ${clip ? '' : `onclick="ORL.enterWarehouse('${id}')" title="${esc(name)} — click to open" onmouseenter="ORL.mapHover(this, true)" onmouseleave="ORL.mapHover(this, false)"`}>
        ${shape}
        ${clip ? `<div onclick="ORL.enterWarehouse('${id}')" title="${esc(name)} — click to open"
             onmouseenter="ORL.mapHover(this.parentElement, true)" onmouseleave="ORL.mapHover(this.parentElement, false)"
             style="position:absolute; inset:0; clip-path:polygon(${clipCss}); cursor:pointer;"></div>` : ''}
        <div style="position:absolute; left:0; right:0; top:0; ${labelTopPct != null ? `bottom:${100 - labelTopPct}%;` : 'bottom:0;'} display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; pointer-events:none;">
          <div style="font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:clamp(11px,1.6vw,20px); text-transform:uppercase; letter-spacing:0.4px; color:#1E1E1C; text-align:center;">${esc(name)}</div>
          ${sub ? `<div style="font-family:'JetBrains Mono',monospace; font-size:clamp(9px,1vw,12px); color:#8A877C;">${esc(sub)}</div>` : ''}
        </div>
      </div>`;
    };
    const hatchStrip = (leftPct, topPct, wPct, hPct) => `
      <div style="position:absolute; left:${leftPct}%; top:${topPct}%; width:${wPct}%; height:${hPct}%; box-sizing:border-box;
                  border:2px solid #1E3A6B; border-radius:2px;
                  background:repeating-linear-gradient(45deg, #1E3A6B 0 2px, transparent 2px 10px),
                             repeating-linear-gradient(-45deg, #1E3A6B 0 2px, transparent 2px 10px);"
           title="Racking / dock-strip wall"></div>`;
    const dock = (leftPct, topPct, wPct, hPct) => `
      <div style="position:absolute; left:${leftPct}%; top:${topPct}%; width:${wPct}%; height:${hPct}%; box-sizing:border-box;
                  border:2px solid #1E3A6B; border-radius:3px; background:#FFFFFF;
                  display:flex; align-items:center; justify-content:center;
                  font-family:'JetBrains Mono',monospace; font-weight:700; font-size:clamp(8px,0.85vw,11px); color:#1E1E1C; text-transform:uppercase; letter-spacing:0.5px;">Dock</div>`;

    return `
      <div class="orl-warehouse">
        <div class="orl-sitemap-scroll"><div class="orl-sitemap" style="position:relative; width:100%; aspect-ratio:16/9; background:#FFFFFF; box-sizing:border-box;">
          <div style="position:absolute; left:0; right:0; top:0; bottom:21.5%; border:4px solid #1E1E1C; box-sizing:border-box; pointer-events:none;"></div>
          ${building('fridge60', 'Fridge 60', '', 4, 10, 50, 55, '0 0, 100 0, 100 30, 29 30, 29 100, 0 100', 30)}
          ${building('fridge50', 'Fridge 50', '', 23, 34, 12.5, 31)}
          ${building('fridge40', 'Fridge 40', '', 39, 34, 11, 26)}
          ${hatchStrip(54, 0, 2, 14)}
          ${hatchStrip(54, 24, 2, 46)}
          ${building('dry', 'Dry Produce 10', '', 57, 0, 16.5, 65)}
          ${hatchStrip(75, 0, 2, 70)}
          ${building('freezer', 'Freezer 30', '', 78, 0, 21, 48)}
          ${dock(8, 74, 7, 4.5)}
          ${dock(25.75, 74, 7, 4.5)}
          ${dock(41, 74, 7, 4.5)}
          ${dock(56, 74, 5, 4.5)}
          <div onclick="ORL.enterWarehouseAtRack('dry', 14)" title="Rack #14 — click to open" onmouseenter="ORL.mapHover(this, true)" onmouseleave="ORL.mapHover(this, false)"
               style="position:absolute; left:61.5%; top:74%; width:4%; height:4.5%; box-sizing:border-box; cursor:pointer; border:2px solid #1E3A6B; border-radius:2px; background:#F6F2E9; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:8px; color:#1E1E1C; transition:background 0.1s ease;">R14</div>
          ${dock(66.75, 74, 5, 4.5)}
          ${dock(81.5, 74, 9, 4.5)}
          <div onclick="ORL.enterWarehouseAtRack('dry', 5)" title="Rack #5 — click to open" onmouseenter="ORL.mapHover(this, true)" onmouseleave="ORL.mapHover(this, false)"
               style="position:absolute; left:96%; top:60%; width:4%; height:18%; box-sizing:border-box; cursor:pointer; border:2px solid #1E3A6B; border-radius:2px; background:#F6F2E9; display:flex; align-items:center; justify-content:center; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:9px; color:#1E1E1C; transition:background 0.1s ease;">R5</div>
        </div>
        </div>
      </div>
      ${fridgeButtonsHtml()}`;
  }
  function fridgeButtonsHtml() {
    const btn = id => {
      const n = ((whCache[id] && whCache[id].floorData && whCache[id].floorData[FRIDGE_SPOT]) || []).length;
      return `<button class="orl-btn" onclick="ORL.openFridge('${id}')"
                style="flex:1 1 0; min-width:0; min-height:56px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px;">
          <span style="font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:18px; letter-spacing:0.4px; text-transform:uppercase; color:#1E1E1C;">${esc(WAREHOUSES[id].name)}</span>
          <span style="font-size:11.5px; color:#8A877C;">${n} product${n === 1 ? '' : 's'}</span>
        </button>`;
    };
    // The New Freezer is racked, so its button opens the rack plan and counts pallets.
    const freezerBtn = id => {
      const cache = whCache[id] || { rows: [], data: {} };
      let filled = 0, total = 0;
      cache.rows.forEach(row => {
        const l = WAREHOUSES[id].layout[row.id];
        total += l ? l.exists.size : 0;
        const d = cache.data[row.id] || {};
        Object.keys(d).forEach(code => { if (d[code] && d[code].length) filled++; });
      });
      return `<button class="orl-btn" onclick="ORL.enterWarehouse('${id}')"
                style="flex:1 1 0; min-width:0; min-height:56px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px;">
          <span style="font-family:'Barlow Condensed',sans-serif; font-weight:700; font-size:18px; letter-spacing:0.4px; text-transform:uppercase; color:#1E1E1C;">${esc(WAREHOUSES[id].name)}</span>
          <span style="font-size:11.5px; color:#8A877C;">${filled}/${total} pallets</span>
        </button>`;
    };
    return `<div style="display:flex; gap:10px; max-width:1180px; margin:14px auto 0;">${btn('meatfridge')}${btn('fishfridge')}${freezerBtn('newfreezer')}</div>`;
  }

  window.ORL = {
    goDashboard() { state.warehouseId = null; state.screen = 'dashboard'; render(); },
    showMap() { state.warehouseId = null; state.screen = 'map'; render(); },
    mapHover(el, on) {
      const svgShape = el.querySelector('polygon');
      if (svgShape) {
        svgShape.setAttribute('fill', on ? '#FFF3B0' : '#F6F2E9');
      } else {
        el.style.background = dkVal('background', on ? '#FFF3B0' : 'linear-gradient(180deg, #FBFAF7 0%, #F3EFE6 100%)');
      }
    },
    enterWarehouse(whId) { switchWarehouse(whId); },
    async enterWarehouseAtRack(whId, rackId) {
      const wh = WAREHOUSES[whId];
      if (!wh) return;
      if (!whCache[whId]) await loadWarehouseData(whId);
      const cache = whCache[whId];
      CURRENT_WH = wh;
      RACK_IDS = wh.rackIds;
      RACK_LAYOUT = wh.layout;
      FLOOR_IDS = wh.floorIds;
      state.warehouseId = whId;
      state.rows = cache.rows;
      state.data = cache.data;
      state.floorData = cache.floorData;
      state.activeRowId = rackId;
      state.screen = 'rack';
      render();
    },
    goOverview() { state.screen = 'overview'; render(); },
    goToRack(id) { state.activeRowId = id; state.screen = 'rack'; render(); },
    setActiveRow(id) { state.activeRowId = id; render(); },
    setScreen(s) { state.screen = s; render(); },
    updateField: updateRowField,
    openEditor, closeEditor,

    dragStart(event, rowId, code) {
      isDragging = true;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', JSON.stringify({ rowId, code }));
    },
    dragOver(event) { event.preventDefault(); },
    dragEnter(event, el) {
      event.preventDefault();
      el.classList.add(el.classList.contains('filled') ? 'orl-drop-bad' : 'orl-drop-ok');
    },
    dragLeave(event, el) {
      el.classList.remove('orl-drop-ok', 'orl-drop-bad');
    },
    async dropOn(event, targetRowId, targetCode) {
      event.preventDefault();
      event.currentTarget.classList.remove('orl-drop-ok', 'orl-drop-bad');

      let src;
      try { src = JSON.parse(event.dataTransfer.getData('text/plain')); } catch (e) { return; }
      if (!src) return;
      await movePallet(src.rowId, src.code, targetRowId, targetCode);
    },

    openFloorEditor(floorId) {
      const items = floorItems(floorId).map(editRow);
      const consignDefault = items.length > 0 && items.every(it => it.consignment);
      state.floorEditing = { floorId, items, itemMoveIndex: null, itemMoveTarget: null, consignDefault };
      render();
    },
    closeFloorEditor() { state.floorEditing = null; render(); },
    async openFridge(whId) {
      const wh = WAREHOUSES[whId];
      if (!wh || !wh.fridge) return;
      if (!whCache[whId]) await loadWarehouseData(whId);
      const cache = whCache[whId];
      CURRENT_WH = wh;
      RACK_IDS = wh.rackIds;
      RACK_LAYOUT = wh.layout;
      FLOOR_IDS = wh.floorIds;
      state.warehouseId = whId;
      state.rows = cache.rows;
      state.data = cache.data;
      state.floorData = cache.floorData;
      state.activeRowId = null;
      state.screen = 'fridge';
      await mergeFloorDataFromServer(); // open on the freshest copy
      ORL.openFloorEditor(FRIDGE_SPOT);
      // A product picked with "Give it a location" lands in the list, ready to count.
      const e = state.floorEditing;
      if (state.placing && e) {
        e.items.push({ sku: state.placing.sku, description: state.placing.description, quantity: null, quantityUnit: null,
                       consignment: palletConsState(e) === 'on' });
        render();
      }
    },
    addFloorItem() {
      commitEditorInputs();
      const items = state.floorEditing.items;
      const last = items[items.length - 1];
      // A blank row is already waiting at the bottom: go to it, don't stack another.
      if (!last || last.sku.trim() || last.description.trim()) {
        if (items.length >= itemLimit()) return;
        items.push({ sku: '', description: '', quantity: null, quantityUnit: null,
                     consignment: palletConsState(state.floorEditing) === 'on' });
        render();
      }
      // Straight into the new row with the keyboard up — no second tap.
      focusItemField('floor', items.length - 1);
    },
    removeFloorItem(i) {
      commitEditorInputs();
      state.floorEditing.items.splice(i, 1);
      render();
    },
    // Select the count on focus so typing replaces it: tapping "1" and typing
    // 12 gave 112. Deferred because a tap's own mouseup clears a selection made
    // during focus on iOS.
    selectQty(el) {
      try { el.select(); } catch (e) {}
      setTimeout(() => { if (document.activeElement === el) { try { el.select(); } catch (e) {} } }, 0);
    },
    setFloorItemQty(i, el) { setCount(state.floorEditing, i, el); },
    async submitFloorEditor() {
      const e = state.floorEditing;
      // A second tap while the first save is still in flight would write and
      // log the same change twice.
      if (!e || e.saving || e.busy) return;
      commitEditorInputs();
      if (acInput) acHide();
      if (refuseInvalid('floor', e)) return;
      markSaving(e, true);
      const cleaned = e.items.filter(hasProduct).map(savedRow);
      // Refresh everyone else's items first, then change only this floor area.
      await mergeFloorDataFromServer();
      const before = floorItems(e.floorId);
      setFloorItems(e.floorId, cleaned);
      const ok = await saveFloor(e.floorId);
      if (!ok) {
        // Didn't reach the server: put the area back and keep the editor open
        // with everything still typed in, so Save can simply be tapped again.
        // Closing it here showed the count as saved on this phone only, and the
        // next live refresh quietly removed it.
        setFloorItems(e.floorId, before);
        e.saving = false;
        render();
        return;
      }
      logItemDiff(CURRENT_WH.floorLabel(e.floorId), CURRENT_WH.name, before, cleaned);
      if (state.floorEditing === e) state.floorEditing = null;
      state.placing = null;
      render();
    },

    addItem() {
      commitEditorInputs();
      const items = state.editing.items;
      const last = items[items.length - 1];
      // A blank row is already waiting at the bottom: go to it, don't stack another.
      if (!last || last.sku.trim() || last.description.trim()) {
        if (items.length >= MAX_ITEMS) return;
        items.push({ sku: '', description: '', quantity: null, quantityUnit: null,
                     consignment: palletConsState(state.editing) === 'on' });
        render();
      }
      // Straight into the new row with the keyboard up — no second tap.
      focusItemField('rack', items.length - 1);
    },
    removeItem(i) {
      commitEditorInputs();
      state.editing.items.splice(i, 1);
      render();
    },
    setItemQty(i, el) { setCount(state.editing, i, el); },

    // Consignment. The pallet/area switch marks every product (and anything
    // added to it afterwards); the C tag flips one product. Saved with Save.
    togglePalletConsignment(editor) {
      const ed = editor === 'floor' ? state.floorEditing : state.editing;
      if (!ed || ed.saving) return;
      commitEditorInputs();
      const on = palletConsState(ed) !== 'on';
      ed.items.forEach(it => { it.consignment = on; });
      ed.consignDefault = on;
      render();
    },
    toggleItemConsignment(editor, i) {
      const ed = editor === 'floor' ? state.floorEditing : state.editing;
      const it = ed && ed.items[i];
      if (!it || ed.saving) return;
      commitEditorInputs();
      it.consignment = !it.consignment;
      render();
    },
    async submitEditor() {
      const e = state.editing;
      // A second tap while the first save is still in flight would write and
      // log the same change twice.
      if (!e || e.saving || e.busy) return;
      commitEditorInputs();
      if (acInput) acHide();
      if (refuseInvalid('rack', e)) return;
      markSaving(e, true);
      const cleaned = e.items.filter(hasProduct).map(savedRow);
      // Refresh everyone else's items first, then change only this slot.
      await mergeRackDataFromServer();
      const code = e.level + '-' + e.pos;
      const before = cellItems(e.rowId, code);
      setCellItems(e.rowId, code, cleaned);
      const ok = await saveCell(e.rowId, code);
      if (!ok) {
        // Didn't reach the server: put the slot back and keep the editor open
        // with everything still typed in, so Save can simply be tapped again.
        // Closing it here showed the count as saved on this phone only, and the
        // next live refresh quietly removed it.
        setCellItems(e.rowId, code, before);
        e.saving = false;
        render();
        return;
      }
      logItemDiff(fullLoc(e.rowId, e.level, e.pos), CURRENT_WH.name, before, cleaned);
      if (state.editing === e) state.editing = null;
      state.placing = null;
      render();
    },
    pickItemField(i, field, value) {
      const it = state.editing && state.editing.items[i];
      if (!it) return;
      applyItemField(it, field, value);
      patchItemRow('rack', i, it);
    },
    pickFloorItemField(i, field, value) {
      const it = state.floorEditing && state.floorEditing.items[i];
      if (!it) return;
      applyItemField(it, field, value);
      patchItemRow('floor', i, it);
    },

    /* --- inventory navigation --- */
    goFind() { state.screen = 'find'; render(); },
    goCatalog() { state.screen = 'catalog'; render(); },
    goAudit() { state.screen = 'audit'; render(); },
    setFindQuery(v) { state.findQuery = v; renderKeepingFocus(); },
    setCatalogQuery(v) { state.catalogQuery = v; renderKeepingFocus(); },
    setFindView(v) { state.findView = v; render(); },
    setCatalogFilter(v) { state.catalogFilter = v; render(); },
    findItem(code) { state.findQuery = code; state.screen = 'find'; render(); },
    startPlacing(sku, description) {
      state.placing = { sku: sku, description: description };
      state.screen = 'map';
      render();
      showFlash('Pick a warehouse, then tap the pallet slot for ' + (sku || description) + '.');
    },
    cancelPlacing() { state.placing = null; render(); },
    async goToLocation(whId, rowId, level, pos) {
      if (whId !== state.warehouseId) await switchWarehouse(whId);
      state.activeRowId = rowId;
      state.screen = 'rack';
      openEditor(rowId, level, pos);
    },
    async goToFloor(whId, floorId) {
      if (WAREHOUSES[whId] && WAREHOUSES[whId].fridge) return ORL.openFridge(whId);
      if (whId !== state.warehouseId) await switchWarehouse(whId);
      state.screen = 'overview';
      ORL.openFloorEditor(floorId);
    },

    // One move at a time per editor. A second tap while the first move is still
    // saving found the pallet already sitting at the target and offered to swap
    // it straight back.
    confirmMove() { return onceAtATime(state.editing, () => ORL.confirmMoveNow()); },
    confirmItemMove() { return onceAtATime(state.editing, () => ORL.confirmItemMoveNow()); },
    confirmFloorItemMove() { return onceAtATime(state.floorEditing, () => ORL.confirmFloorItemMoveNow()); },

    toggleMove() { commitEditorInputs(); state.editing.showMove = !state.editing.showMove; render(); },
    setMoveField(field, value) {
      commitEditorInputs();
      state.editing.moveTarget[field] = value;
      if (field === 'whId') {
        const targetRows = (whCache[value] && whCache[value].rows) || [];
        state.editing.moveTarget.rowId = targetRows[0] ? targetRows[0].id : null;
        const levels = (WAREHOUSES[value].layout[state.editing.moveTarget.rowId] || {}).levelsOrder || [];
        state.editing.moveTarget.level = levels[0];
        state.editing.moveTarget.pos = 1;
      } else if (field === 'rowId') {
        const levels = WAREHOUSES[state.editing.moveTarget.whId].layout[value].levelsOrder;
        if (!levels.includes(state.editing.moveTarget.level)) state.editing.moveTarget.level = levels[0];
      }
      render();
    },
    async confirmMoveNow() {
      commitEditorInputs();
      const e = state.editing;
      const src = { whId: state.warehouseId, rowId: e.rowId, code: e.level + '-' + e.pos };
      const tgt = { whId: e.moveTarget.whId, rowId: e.moveTarget.rowId, code: e.moveTarget.level + '-' + e.moveTarget.pos };
      if (src.whId === tgt.whId && src.rowId === tgt.rowId && src.code === tgt.code) { showFlash('Pick a different location to move to.'); return; }

      const targetWh = WAREHOUSES[tgt.whId];
      const targetLayout = targetWh.layout[tgt.rowId];
      if (!targetLayout || !targetLayout.exists.has(tgt.code)) {
        showFlash(tgt.rowId + '-' + tgt.code + ' does not exist in ' + targetWh.name + '.');
        return;
      }

      if (refuseInvalid('rack', e)) return;
      const sourceItems = e.items.filter(hasProduct).map(savedRow);

      const targetCache = whCache[tgt.whId];
      const targetItems = (targetCache.data[tgt.rowId] && targetCache.data[tgt.rowId][tgt.code]) || [];

      if (targetItems.length && !(await askConfirm(
        tgt.rowId + '-' + tgt.code + ' already has ' + targetItems.length + ' item(s) in ' + targetWh.name + ". Swap the two pallets' contents?",
        'Swap pallets'))) return;
      // The editor may have been closed or replaced while the dialog was open.
      if (state.editing !== e) return;

      // write the moved pallet into the target warehouse's data
      if (!targetCache.data[tgt.rowId]) targetCache.data[tgt.rowId] = {};
      if (sourceItems.length) targetCache.data[tgt.rowId][tgt.code] = sourceItems;
      else delete targetCache.data[tgt.rowId][tgt.code];

      const srcLabel = fullLoc(src.rowId, e.level, e.pos);
      const tgtLabel = fullLoc(tgt.rowId, e.moveTarget.level, e.moveTarget.pos) + (tgt.whId !== src.whId ? ' (' + targetWh.name + ')' : '');
      sourceItems.forEach(it => logAudit(targetItems.length ? 'swapped' : 'moved', {
        sku: it.sku, desc: it.description, qty: it.quantity, qtyUnit: it.quantityUnit, wh: CURRENT_WH.name, from: srcLabel, to: tgtLabel
      }));
      targetItems.forEach(it => logAudit('swapped', {
        sku: it.sku, desc: it.description, qty: it.quantity, qtyUnit: it.quantityUnit, wh: targetWh.name, from: tgtLabel, to: srcLabel
      }));

      // write whatever was at the target (for a swap) back into the source slot
      setCellItems(src.rowId, src.code, targetItems);

      // Both slots saved together — both or neither (see persistMove).
      const moved = await persistMove(cellPayload(tgt.whId, tgt.rowId, tgt.code), cellPayload(src.whId, src.rowId, src.code));

      state.editing = null;
      if (moved && tgt.whId === state.warehouseId) {
        state.activeRowId = tgt.rowId;
        state.screen = 'rack';
      }
      render();
    },

    setItemMoveAmount(editor, field, value) {
      const ed = editor === 'floor' ? state.floorEditing : state.editing;
      if (!ed || (field !== 'box' && field !== 'unit' && !isWeightAmt(field))) return;
      ed.itemMoveAmount = ed.itemMoveAmount || {};
      ed.itemMoveAmount[field] = isWeightAmt(field) ? parseWeight(value) : parseCount(value);
    },
    toggleItemMove(i) {
      commitEditorInputs();
      const e = state.editing;
      if (e.itemMoveIndex === i) {
        e.itemMoveIndex = null;
      } else {
        e.itemMoveIndex = i;
        e.itemMoveAmount = {};
        e.itemMoveTarget = { whId: state.warehouseId, rowId: e.rowId, level: e.level, pos: e.pos };
      }
      render();
    },
    setItemMoveField(field, value) {
      commitEditorInputs();
      const e = state.editing;
      e.itemMoveTarget[field] = value;
      if (field === 'whId') {
        const targetRows = (whCache[value] && whCache[value].rows) || [];
        e.itemMoveTarget.rowId = targetRows[0] ? targetRows[0].id : null;
        const levels = (WAREHOUSES[value].layout[e.itemMoveTarget.rowId] || {}).levelsOrder || [];
        e.itemMoveTarget.level = levels[0];
        e.itemMoveTarget.pos = 1;
      } else if (field === 'rowId') {
        const levels = WAREHOUSES[e.itemMoveTarget.whId].layout[value].levelsOrder;
        if (!levels.includes(e.itemMoveTarget.level)) e.itemMoveTarget.level = levels[0];
      }
      render();
    },
    async confirmItemMoveNow() {
      commitEditorInputs();
      const e = state.editing;
      const i = e.itemMoveIndex;
      if (i == null || !e.items[i]) return;
      if (refuseInvalid(e === state.floorEditing ? 'floor' : 'rack', e)) return;
      const item = savedRow(e.items[i]);
      if (!item.sku && !item.description) { showFlash('This item is empty — nothing to move.'); return; }
      const amt = resolveMoveAmount(e, item);
      if (amt.error) { showFlash(amt.error); return; }

      const t = e.itemMoveTarget;
      if (WAREHOUSES[t.whId].fridge) return moveIntoFridge('rack', e, i, item, amt);
      const srcCode = e.level + '-' + e.pos;
      const tgtCode = t.level + '-' + t.pos;
      if (t.whId === state.warehouseId && t.rowId === e.rowId && tgtCode === srcCode) {
        showFlash('Pick a different pallet to move this item to.');
        return;
      }

      const targetWh = WAREHOUSES[t.whId];
      const targetLayout = targetWh.layout[t.rowId];
      if (!targetLayout || !targetLayout.exists.has(tgtCode)) {
        showFlash(t.rowId + '-' + tgtCode + ' does not exist in ' + targetWh.name + '.');
        return;
      }

      const targetCache = whCache[t.whId];
      if (!targetCache.data[t.rowId]) targetCache.data[t.rowId] = {};
      const existingTarget = targetCache.data[t.rowId][tgtCode] || [];
      if (existingTarget.length >= MAX_ITEMS) {
        showFlash('That pallet already has the maximum of ' + MAX_ITEMS + ' items.');
        return;
      }
      if (existingTarget.some(t => productKey(t) === productKey(item))) {
        showFlash('That pallet already has ' + (item.description || item.sku) + ' — open it and add to its count instead.');
        return;
      }

      // Take it off the pallet open in the editor — the whole line, or only
      // the amount moved, the rest staying where it is.
      const moved = movedPart(item, amt);
      if (amt.full) e.items.splice(i, 1);
      else leaveRest(e.items[i], item, amt);
      const remainingSourceItems = e.items.filter(it => it.sku.trim() || it.description.trim())
        .map(savedRow);
      setCellItems(e.rowId, srcCode, remainingSourceItems);

      // add it onto the target pallet
      targetCache.data[t.rowId][tgtCode] = [...existingTarget, moved];
      logAudit('moved', {
        sku: item.sku, desc: item.description, qty: moved.quantity, qtyUnit: moved.quantityUnit, wh: CURRENT_WH.name,
        from: fullLoc(e.rowId, e.level, e.pos),
        to: fullLoc(t.rowId, t.level, t.pos) + (t.whId !== state.warehouseId ? ' (' + targetWh.name + ')' : '')
      });

      // Both pallets saved together — both or neither (see persistMove). On a
      // failure the editor closes, because the screen was re-read from the server.
      if (!(await persistMove(cellPayload(t.whId, t.rowId, tgtCode), cellPayload(state.warehouseId, e.rowId, srcCode)))) {
        state.editing = null;
        render();
        return;
      }

      e.itemMoveIndex = null;
      e.itemMoveAmount = {};
      // The flash no longer redraws the screen, so redraw the editor here.
      render();
      const dt = depthInfo(t.rowId, t.rowId + '-' + tgtCode);
      const displayTgt = dt.clean + (dt.tag && dt.tag !== 'Front' ? dt.suffix : '');
      showFlash('Moved ' + fmtCount(amt.box, amt.unit, amt.lbs, amt.kg) + ' to ' + displayTgt + (t.whId !== state.warehouseId ? ' in ' + targetWh.name : '') + '.' +
        (amt.full ? '' : ' ' + fmtCount(item.quantity - amt.box, item.quantityUnit - amt.unit, amt.lbs == null ? null : wOf(item.weightLbs - amt.lbs), amt.kg == null ? null : wOf(item.weightKg - amt.kg)) + ' left here.'));
    },

    // Jump straight from the spreadsheet view into a pallet's per-item move panel.
    moveItemFromTable(rowId, level, pos, itemIndex) {
      openEditor(rowId, level, pos);
      state.editing.itemMoveIndex = itemIndex;
      state.editing.itemMoveAmount = {};
      state.editing.itemMoveTarget = { whId: state.warehouseId, rowId, level, pos };
      render();
    },

    toggleFloorItemMove(i) {
      commitEditorInputs();
      const e = state.floorEditing;
      if (e.itemMoveIndex === i) {
        e.itemMoveIndex = null;
      } else {
        const baseWh = CURRENT_WH.fridge ? WAREHOUSES.dry : CURRENT_WH;
        const firstRow = (whCache[baseWh.id] || state).rows[0];
        e.itemMoveIndex = i;
        e.itemMoveAmount = {};
        e.itemMoveTarget = { whId: baseWh.id, rowId: firstRow.id, level: baseWh.layout[firstRow.id].levelsOrder[0], pos: 1 };
      }
      render();
    },
    setFloorItemMoveField(field, value) {
      commitEditorInputs();
      const e = state.floorEditing;
      e.itemMoveTarget[field] = value;
      if (field === 'whId') {
        const targetRows = (whCache[value] && whCache[value].rows) || [];
        e.itemMoveTarget.rowId = targetRows[0] ? targetRows[0].id : null;
        const levels = (WAREHOUSES[value].layout[e.itemMoveTarget.rowId] || {}).levelsOrder || [];
        e.itemMoveTarget.level = levels[0];
        e.itemMoveTarget.pos = 1;
      } else if (field === 'rowId') {
        const levels = WAREHOUSES[e.itemMoveTarget.whId].layout[value].levelsOrder;
        if (!levels.includes(e.itemMoveTarget.level)) e.itemMoveTarget.level = levels[0];
      }
      render();
    },
    async confirmFloorItemMoveNow() {
      commitEditorInputs();
      const e = state.floorEditing;
      const i = e.itemMoveIndex;
      if (i == null || !e.items[i]) return;
      if (refuseInvalid(e === state.floorEditing ? 'floor' : 'rack', e)) return;
      const item = savedRow(e.items[i]);
      if (!item.sku && !item.description) { showFlash('This item is empty — nothing to move.'); return; }
      const amt = resolveMoveAmount(e, item);
      if (amt.error) { showFlash(amt.error); return; }

      const t = e.itemMoveTarget;
      if (WAREHOUSES[t.whId].fridge) return moveIntoFridge('floor', e, i, item, amt);
      const tgtCode = t.level + '-' + t.pos;
      const targetWh = WAREHOUSES[t.whId];
      const targetLayout = targetWh.layout[t.rowId];
      if (!targetLayout || !targetLayout.exists.has(tgtCode)) {
        showFlash(t.rowId + '-' + tgtCode + ' does not exist in ' + targetWh.name + '.');
        return;
      }

      const targetCache = whCache[t.whId];
      if (!targetCache.data[t.rowId]) targetCache.data[t.rowId] = {};
      const existingTarget = targetCache.data[t.rowId][tgtCode] || [];
      if (existingTarget.length >= MAX_ITEMS) {
        showFlash('That pallet already has the maximum of ' + MAX_ITEMS + ' items.');
        return;
      }
      if (existingTarget.some(t => productKey(t) === productKey(item))) {
        showFlash('That pallet already has ' + (item.description || item.sku) + ' — open it and add to its count instead.');
        return;
      }

      // Take it out of floor storage — the whole line, or only the amount moved.
      const moved = movedPart(item, amt);
      if (amt.full) e.items.splice(i, 1);
      else leaveRest(e.items[i], item, amt);
      const remainingItems = e.items.filter(it => it.sku.trim() || it.description.trim())
        .map(savedRow);
      setFloorItems(e.floorId, remainingItems);

      // add it onto the target rack pallet
      targetCache.data[t.rowId][tgtCode] = [...existingTarget, moved];
      logAudit('moved', {
        sku: item.sku, desc: item.description, qty: moved.quantity, qtyUnit: moved.quantityUnit, wh: CURRENT_WH.name,
        from: CURRENT_WH.floorLabel(e.floorId),
        to: fullLoc(t.rowId, t.level, t.pos) + (t.whId !== state.warehouseId ? ' (' + targetWh.name + ')' : '')
      });
      // Rack target and floor source saved together (see persistMove).
      if (!(await persistMove(cellPayload(t.whId, t.rowId, tgtCode), floorPayload(state.warehouseId, e.floorId)))) {
        state.floorEditing = null;
        render();
        return;
      }

      e.itemMoveIndex = null;
      e.itemMoveAmount = {};
      // The flash no longer redraws the screen, so redraw the editor here.
      render();
      const dt = depthInfo(t.rowId, t.rowId + '-' + tgtCode);
      const displayTgt = dt.clean + (dt.tag && dt.tag !== 'Front' ? dt.suffix : '');
      showFlash('Moved ' + fmtCount(amt.box, amt.unit, amt.lbs, amt.kg) + ' to ' + displayTgt + (t.whId !== state.warehouseId ? ' in ' + targetWh.name : '') + '.' +
        (amt.full ? '' : ' ' + fmtCount(item.quantity - amt.box, item.quantityUnit - amt.unit, amt.lbs == null ? null : wOf(item.weightLbs - amt.lbs), amt.kg == null ? null : wOf(item.weightKg - amt.kg)) + ' left here.'));
    },

    // Jump straight from the spreadsheet view into a floor pallet's move panel.
    moveFloorItemFromTable(floorId, itemIndex) {
      ORL.openFloorEditor(floorId);
      ORL.toggleFloorItemMove(itemIndex);
    },

    quickSaveItem(rowId, code, itemIndex, sku, description) {
      const items = cellItems(rowId, code).map(editRow);
      if (!items[itemIndex]) return;
      if (sku !== null) applyItemField(items[itemIndex], 'sku', sku);
      if (description !== null) applyItemField(items[itemIndex], 'description', description);
      const bad = invalidReason(items);
      if (bad) { showFlash(bad); render(); return; }
      logItemDiff(fullLoc(rowId, code.split('-')[0], code.split('-')[1]), CURRENT_WH.name, cellItems(rowId, code), items);
      setCellItems(rowId, code, items);
      saveCell(rowId, code);
      render();
    },
    quickSaveItemQty(rowId, code, itemIndex, field, qty) {
      const items = cellItems(rowId, code).map(editRow);
      if (!items[itemIndex]) return;
      if (field !== 'quantity' && field !== 'quantityUnit') return;
      items[itemIndex][field] = parseCount(qty) || 0;
      logItemDiff(fullLoc(rowId, code.split('-')[0], code.split('-')[1]), CURRENT_WH.name, cellItems(rowId, code), items);
      setCellItems(rowId, code, items);
      saveCell(rowId, code);
      render();
    },
    quickSaveFloorItem(floorId, itemIndex, sku, description) {
      const items = floorItems(floorId).map(editRow);
      if (!items[itemIndex]) return;
      if (sku !== null) applyItemField(items[itemIndex], 'sku', sku);
      if (description !== null) applyItemField(items[itemIndex], 'description', description);
      const bad = invalidReason(items);
      if (bad) { showFlash(bad); render(); return; }
      setFloorItems(floorId, items);
      saveFloor(floorId);
      render();
    },
    quickSaveFloorItemQty(floorId, itemIndex, field, qty) {
      const items = floorItems(floorId).map(editRow);
      if (!items[itemIndex]) return;
      if (field !== 'quantity' && field !== 'quantityUnit') return;
      items[itemIndex][field] = parseCount(qty) || 0;
      setFloorItems(floorId, items);
      saveFloor(floorId);
      render();
    },
    setSearch(v) { state.search = v; renderKeepingFocus(); },
    // Both Export buttons download the Excel the server builds from the saved
    // count — Location, Area, SKU, Description, Boxes, Units, Consignment,
    // In Odoo, Counted by, Last updated. The rack spreadsheet's button limits
    // it to the area on screen; the Find spreadsheet's covers every area.
    exportCsv() { downloadExport('?unit=' + encodeURIComponent(CURRENT_WH.id)); },
    exportFindCsv() { downloadExport(''); },
    async resetAll() {
      const whId = state.warehouseId;
      if (!(await askConfirm('This clears all saved pallet data for ' + CURRENT_WH.name + ', including floor storage. Rack layout is kept. Continue?',
        'Clear all data', true))) return;
      // Never clear a different warehouse than the one the question named.
      if (state.warehouseId !== whId) return;
      logAudit('cleared', { wh: CURRENT_WH.name, desc: 'All pallet data for ' + CURRENT_WH.name });
      state.data = {};
      state.floorData = {};
      whCache[state.warehouseId].data = state.data;
      whCache[state.warehouseId].floorData = state.floorData;
      // Use the dedicated clear action — a whole-blob save of {} would delete
      // nothing server-side (no locations in scope), leaving stale rows behind.
      if (STORE.clearUnit) STORE.clearUnit(state.warehouseId);
      else { saveData(); saveFloorData(); }
      render();
    }
  };

  loadState();
  setupViewportVars();
  setupCatalogAutocomplete();
  setupTouchDrag();

  // Live multi-user refresh: poll the shared inventory, plus refresh the instant
  // the tab regains focus. dragend clears the drag guard however a drag ends.
  document.addEventListener('dragend', () => { isDragging = false; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) liveRefresh().catch(() => {}); });
  startLiveRefresh();

  }

  class OdooLocatorApp extends HTMLElement {
    connectedCallback() {
      if (this._rlInit) return;
      this._rlInit = true;
      if (!document.getElementById('odoo-locator-styles')) {
        const style = document.createElement('style');
        style.id = 'odoo-locator-styles';
        style.textContent = dkCss(CSS_TEXT);
        document.head.appendChild(style);
      }
      this.style.display = 'block';
      this.style.width = '100%';
      this.style.minHeight = '100%';
      this.innerHTML = '<div id="orl-root"><div class="orl-loading">Loading Odoo inventory\u2026</div></div>';
      initRackLocator(this);
    }
  }
  if (!customElements.get('odoo-locator-app')) customElements.define('odoo-locator-app', OdooLocatorApp);
})();
