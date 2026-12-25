# Lo del 15-11-2026, en pantalla: el desistimiento al firmar el presupuesto, «Facturada», el mes para la gestoría, lo que
# deja cada trabajo, la zona de un administrador de fincas, quién va en la página del aviso, el material que falta y los contratos de mantenimiento.
# Uso: python3 novedades.py [puerto]   (por defecto 8765) · NAVEGADOR=chromium|firefox|webkit
from cita_pasos import hoja_hasta   # las hojas de la app van paso a paso (20-11-2026)
import os
NAV = os.environ.get('NAVEGADOR', 'chromium')
import asyncio, sys, json
from urllib.parse import unquote
from playwright.async_api import async_playwright
import webkit_linux   # el WebKit de Linux a veces no da una página por cargada: ver webkit_linux.py
import buzon_falso     # el buzón de mejoras no sale a internet en las pruebas: ver buzon_falso.py
from reloj import pon_hora   # la hora de las pruebas es fija: ver reloj.py
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
B = f'http://127.0.0.1:{PORT}/'
ok = 0; fallos = []; errores = []
def es(c, txt):
    global ok
    if c: ok += 1
    else: fallos.append(txt); print('  MAL ', txt)
def oye(pg, nombre):
    pg.on('console', lambda m: webkit_linux.consola(m, nombre, errores))
    pg.on('pageerror', lambda e: errores.append(f'{nombre}! {e}'))
    pg.on('response', lambda r: errores.append(f'{nombre}: {r.status} {r.url}') if r.status >= 400 else None)
    return pg
async def hasta(pg, js, ms=7000):
    try: await pg.wait_for_function(js, timeout=ms); return True
    except Exception: return False
async def toast(pg, trozo): return await hasta(pg, f"(()=>{{const e=document.querySelector('#toast');return e&&e.classList.contains('on')&&e.textContent.includes({json.dumps(trozo)})}})()")
async def texto(pg, sel): return (await pg.locator(sel).first.inner_text()) if await pg.locator(sel).count() else ''
async def firma(pg, sel):
    await pg.locator(sel).scroll_into_view_if_needed()
    bb = await pg.locator(sel).bounding_box(); x, y, w, h = bb['x'], bb['y'], bb['width'], bb['height']
    await pg.mouse.move(x + 20, y + h * .6); await pg.mouse.down()
    for i in range(1, 16): await pg.mouse.move(x + 20 + i * (w - 40) / 16, y + h * (.65 if i % 2 else .3), steps=2)
    await pg.mouse.up(); await pg.wait_for_timeout(150)
PF = """(()=>{const s=[...document.querySelectorAll('section.sec')].find(x=>/^Por facturar/.test(x.querySelector('h2').textContent.trim()));return s?[...s.querySelectorAll('a[href^="#/aviso/"]')].map(a=>a.getAttribute('href').split('/')[2]):[]})()"""
AV = "(id=>{const a=Oficio.estado().avisos.find(x=>x.id===id);return a?JSON.parse(JSON.stringify(a)):null})"
# un aviso nuevo, con cita o urgente, asignado a quien pueda ir; devuelve su número y su técnico
CREA = """((av,cita,tel,dir)=>{const K=OficioNucleo,N=OFICIO_NEGOCIO,cfg=K.cfgDe(N),C={rol:'centralita',id:'oficina'},t=Date.now();let S=Oficio.estado(),c=null;
 if(cita){for(const d of K.diasDe(S,cfg,t,8,true)){const f=d.franjas.find(f=>f.okOf);if(f){c={dia:d.dia,fr:f.id};break}}if(!c)return{err:'sin hueco'}}
 const r=Oficio.hacer({tipo:'pedir',av,origen:'llamada',cli:{nombre:'Prueba',apellidos:'Novedades',tel,dir,cp:Object.keys(N.zonas.cp)[0]},cita:c},C);if(!r.ok)return r;
 S=Oficio.estado();const A=S.avisos.find(a=>a.id===r.id);
 const tec=Object.keys(cfg.tec).find(x=>!K.puedeIr(S,cfg,A,x,t)&&!S.avisos.some(y=>y.tec===x&&(y.e==='camino'||y.e==='curso')));if(!tec)return{err:'sin técnico'};
 const s=Oficio.hacer({tipo:'asignar',id:r.id,tec},C);return s.ok?{id:r.id,tec}:s})"""

async def main():
    async with async_playwright() as p:
        br = await getattr(p, NAV).launch()
        # todo en un mismo navegador de ordenador: en la demo, sin servidor, la oficina y el técnico comparten lo guardado
        perm = ['clipboard-read', 'clipboard-write'] if NAV == 'chromium' else []
        ctx = await br.new_context(viewport={'width': 1280, 'height': 900}, locale='es-ES', timezone_id='Europe/Madrid', permissions=perm, accept_downloads=True); await pon_hora(ctx)
        c = oye(await ctx.new_page(), 'oficina'); await c.goto(B + 'app.html#/bandeja'); await c.wait_for_selector('#nav a')

        # ---------- 1. con cita: el cliente ve los 14 días y tiene que marcar que quiere que se haga ya ----------
        r = await c.evaluate(CREA + "('grifo',true,'611000002','C/ Verdi 7')"); es('id' in r, f'se crea un aviso con cita ({r})')
        cid, ctec = r.get('id'), r.get('tec')
        t = oye(await ctx.new_page(), 'técnico'); await t.goto(B + f'app.html?papel=tecnico&tec={ctec}#/aviso/{cid}'); await t.wait_for_selector('[data-a=voy]')
        await t.click('[data-a=voy]'); await t.wait_for_selector('[data-a=empezar]')
        await t.click('[data-a=empezar]'); await t.wait_for_selector('dialog[open] #pL'); await hoja_hasta(t, '#pF'); await t.wait_for_timeout(250)
        es(await t.locator('#pPide').count() == 1 and '14 días' in await texto(t, '#pDes'), 'con cita: el cliente ve sus 14 días y la casilla')
        await firma(t, '#pF')
        es(await t.locator('#pOk').is_disabled(), 'con cita: con la firma pero sin la casilla, no deja empezar')
        await t.click('#pPide'); es(not await t.locator('#pOk').is_disabled(), 'con la casilla marcada, ya deja empezar')
        await t.click('#pOk'); await t.wait_for_timeout(350)
        A = await c.evaluate(AV + f"('{cid}')")
        es(A and A['e'] == 'curso' and A['pres']['des']['c'] == 'cita' and A['pres']['des']['pide'] > 0, 'con cita: empieza y queda la petición del cliente con su hora')
        await t.goto(B + f'app.html?papel=tecnico&tec={ctec}#/papel/{cid}/presupuesto'); await t.wait_for_selector('.papel')
        pt = await texto(t, '.papel')
        es('Plazos' in pt and 'Este presupuesto vale hasta el' in pt and 'Acepto el presupuesto' in pt and 'No acepto el presupuesto' in pt and 'Por la empresa' in pt, 'el presupuesto lleva sus plazos, quién responde por la empresa y el sitio para aceptarlo o rechazarlo (25-12-2026)')
        es('Formulario de desistimiento' in pt and 'Pediste que lo hiciéramos ya' in pt and '14 días naturales' in pt, 'el presupuesto firmado lleva el desistimiento, la petición y el formulario')

        # ---------- 2. urgencia: nada que marcar, salvo si se añade un aparato nuevo ----------
        r = await c.evaluate(CREA + "('termo',false,'611000001','C/ Verdi 5')"); es('id' in r, f'se crea una urgencia ({r})')
        uid, utec = r.get('id'), r.get('tec')
        t2 = oye(await ctx.new_page(), 'técnico 2'); await t2.goto(B + f'app.html?papel=tecnico&tec={utec}#/aviso/{uid}'); await t2.wait_for_selector('[data-a=voy]')
        await t2.click('[data-a=voy]'); await t2.wait_for_selector('[data-a=empezar]')
        await t2.click('[data-a=empezar]'); await t2.wait_for_selector('dialog[open] #pL'); await t2.wait_for_timeout(250)
        es(await t2.locator('#pPide').count() == 0 and 'no tiene derecho de desistimiento' in (await t2.locator('#pD').text_content() or ''), 'urgencia: sin casilla, y se le dice que la reparación no tiene desistimiento')
        await t2.click('[data-add="termo80"]'); await t2.wait_for_timeout(200)
        es(await t2.locator('#pPide').count() == 1 and 'añadido' in await texto(t2, '#pL'), 'al añadir un termo nuevo sale la casilla, y la línea dice que es un añadido')
        await hoja_hasta(t2, '#pF'); await t2.wait_for_timeout(200)
        await firma(t2, '#pF'); es(await t2.locator('#pOk').is_disabled(), 'urgencia con añadido: sin la casilla no deja empezar')
        await t2.click('#pPide'); await t2.click('#pOk'); await t2.wait_for_timeout(350)
        A = await c.evaluate(AV + f"('{uid}')"); es(A and A['e'] == 'curso' and A['pres']['des']['c'] == 'urgente+', 'urgencia con añadido: empieza con la petición')
        for i, tc in ((cid, ctec), (uid, utec)):
            await c.evaluate(f"Oficio.hacer({{tipo:'terminar',id:'{i}',modo:'tarjeta'}},{{rol:'tecnico',id:'{tc}'}})")

        # ---------- 3. «Por facturar», «Facturada» y copiar los datos ----------
        await c.goto(B + 'app.html#/cobros/facturar'); await c.wait_for_selector('.fija .pestas')
        tc = await c.locator('main').inner_text(); pf = await c.evaluate(PF)
        es(cid in pf and uid in pf, 'cobros: lo terminado sale en «Por facturar»')
        es('Marcar como facturada' in tc, 'cobros: la ayuda dice el nombre del botón («Marcar como facturada»)')
        await c.goto(B + 'app.html#/cobros/caja'); await c.wait_for_selector('.cifras'); tc = await c.locator('main').inner_text()
        es('Lo que deja cada trabajo' in tc and '/ h' in await texto(c, '#deja') and 'El mes para la gestoría' in tc, 'cobros: lo que deja cada trabajo y el mes para la gestoría, con la caja')
        await c.goto(B + f'app.html#/aviso/{uid}'); await c.wait_for_selector('[data-a=facturar]')
        await c.click('[data-a=copiaFac]')
        es(await toast(c, 'Copiado') or await toast(c, 'No se ha podido copiar'), 'copiar los datos de la factura dice qué ha pasado')
        if NAV == 'chromium':
            cp = await c.evaluate("navigator.clipboard.readText()")
            es('Cliente: Prueba Novedades' in cp and uid in cp and 'Total:' in cp, 'en el portapapeles están el cliente, el aviso y el total')
        await c.click('[data-a=facturar]'); await c.wait_for_selector('#fNum'); await c.fill('#fNum', 'F-77'); await c.click('#fOk')
        tm = await toast(c, 'Marcada como facturada'); await c.click('.pestas [data-pesta=trabajo]'); await c.wait_for_selector('#fac')
        es(tm and 'n.º F-77' in await texto(c, '#fac'), 'facturada: queda apuntado con su número, en la pestaña «Trabajo» del aviso')
        es((await c.evaluate(AV + f"('{uid}')"))['fac']['num'] == 'F-77', 'y se guarda en el aviso')
        await c.click('[data-a=desfacturar]'); es(await toast(c, 'Ya no consta') and 'fac' not in (await c.evaluate(AV + f"('{uid}')")), '«Quitar» lo deshace')
        await c.wait_for_selector('[data-a=facturar]'); await c.click('[data-a=facturar]'); await c.wait_for_selector('#fNum'); await c.fill('#fNum', 'F-77'); await c.click('#fOk'); await toast(c, 'Marcada')
        await c.goto(B + 'app.html#/cobros/facturar'); await c.wait_for_selector('.fija .pestas')
        tc = await c.locator('main').inner_text(); pf = await c.evaluate(PF)
        es(uid not in pf and cid in pf, 'cobros: lo facturado deja de salir; lo otro sigue')

        # ---------- 4. el mes para la gestoría: se descarga una hoja de cálculo ----------
        await c.goto(B + 'app.html#/cobros/caja'); await c.wait_for_selector('[data-a=mes]')
        async with c.expect_download() as dl: await c.click('[data-a=mes]')
        d = await dl.value; cuerpo = open(await d.path(), 'rb').read().decode('utf-8')
        es(d.suggested_filename.startswith('ramirez-trabajos-') and d.suggested_filename.endswith('.csv'), f'el archivo se llama como el negocio y el mes ({d.suggested_filename})')
        es(cuerpo.startswith('﻿Fecha;Aviso;Cliente') and uid in cuerpo and cid in cuerpo and ';F-77' in cuerpo, 'el archivo lleva los trabajos del mes y su factura')

        # ---------- 5. la zona del cliente: su factura, y un administrador con sus fincas ----------
        z = oye(await ctx.new_page(), 'cliente'); await z.goto(B + 'cliente.html#/entra/611000001/2468-1357'); await z.wait_for_selector('#salir')
        await z.goto(B + 'cliente.html#/pagos'); await z.wait_for_timeout(150)   # las facturas, en «Pagos» (19-11-2026)
        es('Factura F-77' in await z.locator('main').inner_text(), 'zona: el cliente ve su factura con su número')
        await c.evaluate("""(()=>{const N=OFICIO_NEGOCIO,C={rol:'centralita',id:'oficina'},cp=Object.keys(N.zonas.cp)[0];
          for(const dir of ['C/ de la Finca 1','C/ de la Finca 1, bajos','Av. de la Otra Finca 9'])Oficio.hacer({tipo:'pedir',av:'atasco',origen:'llamada',cli:{nombre:'Fincas',apellidos:'Puig',tel:'611000009',dir,cp}},C)})()""")
        z2 = oye(await ctx.new_page(), 'administrador'); await z2.goto(B + 'cliente.html#/entra/611000009/2468-1357'); await z2.wait_for_selector('#salir')
        fincas = await z2.locator('h3.finca').all_inner_texts()
        es(len(fincas) == 2 and 'Av. de la Otra Finca 9' in fincas and any('Finca 1' in x for x in fincas), f'zona del administrador: sus avisos, agrupados por finca ({fincas})')

        # ---------- 6. quién va, en la página del aviso ----------
        r = await c.evaluate(CREA + "('grifo',false,'611000003','C/ Verdi 9')"); qid, qtec = r.get('id'), r.get('tec')
        k = oye(await ctx.new_page(), 'aviso del cliente'); await k.goto(B + f'cita.html#/aviso/{qid}'); await k.wait_for_selector('.quien')
        n = await c.evaluate(f"OFICIO_NEGOCIO.tecnicos.find(x=>x.id==='{qtec}').n"); q = await texto(k, '.quien')
        es(n in q and 'Furgoneta' in q and await k.locator('.quien .ava').count() == 1, f'quién va: su nombre, su furgoneta y sus iniciales ({q!r})')
        await c.evaluate(f"Oficio.hacer({{tipo:'noacepta',id:'{qid}',modo:'efectivo'}},{{rol:'tecnico',id:'{qtec}'}})")
        await k.reload(); await k.wait_for_selector('.doc'); await k.wait_for_timeout(300)
        es(await k.locator('.quien').count() == 0, 'quién va: acabado el aviso, ya no se enseña')

        # ---------- 7. el material que falta: lo apunta el técnico, la oficina lo ve en su día y lo manda por WhatsApp ----------
        r = await c.evaluate(CREA + "('grifo',true,'611000004','C/ Verdi 11')"); mid, mtec = r.get('id'), r.get('tec')
        es('id' in r, f'se crea otra cita, para el material ({r})')
        t3 = oye(await ctx.new_page(), 'técnico, material'); await t3.goto(B + f'app.html?papel=tecnico&tec={mtec}#/aviso/{mid}/trabajo'); await t3.wait_for_selector('#falta')
        await t3.click('#falta [data-a=falta]'); await t3.wait_for_selector('#faF')
        primero = await t3.locator('[data-fk]').first.get_attribute('data-fk')
        await t3.locator('[data-fk]').first.click(); await hoja_hasta(t3, '[data-fq="1"]'); await t3.click('[data-fq="1"]'); await t3.click('button[form=faF]')
        es(await toast(t3, 'Apuntado') and '2 ×' in await texto(t3, '#falta'), 'el técnico apunta material del catálogo, con cuántos')
        await t3.click('#falta [data-a=falta]'); await t3.wait_for_selector('#faF'); await t3.fill('#fa_t', 'Latiguillo de 40 cm'); await hoja_hasta(t3, 'button[form=faF]'); await t3.click('button[form=faF]')
        es(await toast(t3, 'Apuntado') and 'Latiguillo de 40 cm' in await texto(t3, '#falta'), 'y lo que no está en el catálogo, escrito a mano')
        A = await c.evaluate(AV + f"('{mid}')"); es(A and len(A.get('falta', [])) == 2 and A['falta'][0]['k'] == primero and A['falta'][0]['q'] == 2, 'queda guardado en el aviso')
        await t3.goto(B + f'app.html?papel=tecnico&tec={mtec}#/hoy/material'); await t3.wait_for_selector('#mHoy')   # «Material», su pestaña (20-11-2026)
        mh = await texto(t3, '#mHoy')
        es('Apuntado a mano' in mh and 'Latiguillo de 40 cm' in mh and 'apuntado que falta' in mh and mid in mh, f'en «Hoy», el técnico ve el material de cada día, con lo que falta marcado ({mh[:160]!r})')
        dia = A['cita']['dia']
        await c.goto(B + f'app.html#/equipo/{dia}'); await c.wait_for_selector('.tecds')
        caja = c.locator(f'.tecd[data-tec="{mtec}"] .mat')
        href = (await caja.locator('a[href^="https://wa.me/?text="]').get_attribute('href')) if await caja.count() else ''
        es(await caja.count() == 1 and 'Latiguillo de 40 cm' in await caja.inner_text() and mid in await caja.inner_text(), 'en «Equipo», ese día, el material de cada técnico con sus avisos')
        es(bool(href) and 'Material para el' in unquote(href) and f'Latiguillo de 40 cm ({mid})' in unquote(href), 'y el WhatsApp ya escrito, para mandarlo a quien haga falta')
        await c.goto(B + f'app.html#/aviso/{mid}/trabajo'); await c.wait_for_selector('#falta [data-a=faltaListo]')
        await c.click('#falta [data-a=faltaListo]')
        es(await toast(c, 'ya no falta nada') and 'falta' not in (await c.evaluate(AV + f"('{mid}')")), '«Ya está todo» lo vacía')

        # ---------- 8. los contratos de mantenimiento: el alta, su papel, la zona del cliente, la urgencia sin desplazamiento y la revisión ----------
        cp0 = await c.evaluate("Object.keys(OFICIO_NEGOCIO.zonas.cp)[0]")
        await c.goto(B + 'app.html#/contratos'); await c.wait_for_selector('.cab [data-a=conAlta]')
        await c.click('.pestas [data-pesta=planes]'); await c.wait_for_timeout(200)   # con su marco (20-11-2026): «Por hacer», «Contratos» y «Planes»
        es('Contratos' in await texto(c, 'main h1') and 'al año' in await texto(c, 'main'), 'la pantalla de contratos, con lo que vende el negocio en «Planes»')
        await c.click('.cab [data-a=conAlta]'); await c.wait_for_selector('#caF'); await hoja_hasta(c, '#ca_nomap')
        for k, v in (('nomap', 'Clara Riu'), ('tel', '611000020'), ('dir', 'C/ Verdi 50, 2.º'), ('cp', cp0)):
            await c.fill('#ca_' + k, v)
        await hoja_hasta(c, '#caFi'); await c.click('dialog[open] [data-hps]'); await c.wait_for_timeout(200)
        es('Falta la firma' in await texto(c, 'dialog[open] .hpe') and await c.locator('#caFi').is_visible(), 'sin la firma del cliente no se pasa al cobro, y se dice')
        await firma(c, '#caFi'); await c.click('#ca_pide'); await hoja_hasta(c, '#caM'); await c.click('#caM [data-modo=bizum]')
        es(await c.evaluate("(()=>{const b=[...document.querySelectorAll('#caM .op')],on=b.find(x=>x.getAttribute('aria-checked')==='true'),off=b.find(x=>x.getAttribute('aria-checked')!=='true');return !!on&&!!off&&getComputedStyle(on).borderColor!==getComputedStyle(off).borderColor})()"), 'la forma de pago elegida se ve distinta de las demás, también dentro de una hoja')
        await c.click('button[form=caF]')
        es(await toast(c, 'dado de alta'), 'alta del contrato')
        await c.wait_for_selector('.papel.doc'); pt = await texto(c, '.papel.doc')
        es('Contrato de mantenimiento' in pt and 'Formulario de desistimiento' in pt and 'Pediste que la revisión' in pt and 'Firmado el' in pt and 'Cobrado el' in pt, 'el papel del contrato: el desistimiento, la petición de la revisión, la firma y el cobro')
        con = await c.evaluate("Oficio.estado().contratos.slice(-1)[0].id")
        z3 = oye(await ctx.new_page(), 'cliente con contrato'); await z3.goto(B + 'cliente.html#/entra/611000020/2468-1357'); await z3.wait_for_selector('#cons')
        es('Del ' in await texto(z3, '#cons'), 'en su zona, el cliente ve su contrato')
        await z3.click('#cons a.tj'); await z3.wait_for_selector('.papel.doc')
        es('Formulario de desistimiento' in await texto(z3, '.papel.doc'), 'y su papel, con el formulario')
        r = await c.evaluate(CREA + "('fuga',false,'611000020','C/ Verdi 50, 2.º')"); uc, tc = r.get('id'), r.get('tec')
        A = await c.evaluate(AV + f"('{uc}')"); es(bool(A) and A.get('con', {}).get('id') == con, 'la urgencia de ese cliente lleva su contrato')
        t4 = oye(await ctx.new_page(), 'técnico, contrato'); await t4.goto(B + f'app.html?papel=tecnico&tec={tc}#/aviso/{uc}'); await t4.wait_for_selector('#conB')
        es('no se cobra el desplazamiento' in await texto(t4, '#conB'), 'el técnico ve que en esa urgencia no se cobra el desplazamiento')
        await t4.click('[data-a=voy]'); await t4.wait_for_selector('[data-a=empezar]'); await t4.click('[data-a=empezar]'); await t4.wait_for_selector('#pL'); await t4.wait_for_timeout(250)
        es('incluido en su contrato' in await texto(t4, '#pL'), 'en el presupuesto, el desplazamiento sale incluido')
        await t4.keyboard.press('Escape')
        # el técnico, en casa de un cliente sin contrato: lo ofrece, lo da de alta y queda en su aviso
        r = await c.evaluate(CREA + "('fuga',false,'611000022','C/ Verdi 52, 1.º')"); ut, tt = r.get('id'), r.get('tec')
        t5 = oye(await ctx.new_page(), 'técnico da de alta'); await t5.goto(B + f'app.html?papel=tecnico&tec={tt}#/aviso/{ut}'); await t5.wait_for_selector('[data-a=voy]')
        es(await t5.locator('#conOf').count() == 0, 'antes de llegar, el técnico no ofrece el contrato')
        q5 = "{rol:'tecnico',id:'" + tt + "'}"
        await t5.evaluate(f"Oficio.hacer({{tipo:'voy',id:'{ut}'}},{q5})")
        await t5.evaluate(f"Oficio.hacer({{tipo:'empezar',id:'{ut}',pres:{{lineas:[{{k:Object.keys(OficioNucleo.cfgDe(OFICIO_NEGOCIO).cat)[0],q:1}}],firma:'M1 1L20 20L40 10L60 30L80 12'}}}},{q5})")
        await t5.goto(B + f'app.html?papel=tecnico&tec={tt}#/aviso/{ut}/cliente'); await t5.reload(); await t5.wait_for_selector('#conOf [data-a=conAlta]')   # ofrecerlo, en «Cliente»
        await t5.click('#conOf [data-a=conAlta]'); await t5.wait_for_selector('#caF')
        es(await t5.input_value('#ca_tel') == '611 00 00 22' or (await t5.input_value('#ca_tel')).replace(' ', '') == '611000022', 'en casa del cliente, el técnico abre el contrato con los datos del aviso')
        await hoja_hasta(t5, '[data-ca=mensaje]'); await t5.click('[data-ca=mensaje]'); await hoja_hasta(t5, '#caM'); await t5.click('#caM [data-modo=efectivo]'); await t5.click('button[form=caF]')
        es(await toast(t5, 'dado de alta'), 'el técnico da de alta el contrato')
        await t5.wait_for_selector('.papel.doc'); es('Contrato de mantenimiento' in await texto(t5, '.papel.doc') and 'Volver' in await texto(t5, '.atras'), 'y le enseña el papel al cliente, con «Volver» en vez de «Contratos»')
        A = await t5.evaluate(AV + f"('{ut}')"); es(bool(A) and any('dado de alta' in h.get('txt', '') for h in A.get('h', [])), 'en su aviso queda apuntado')
        await c.goto(B + 'app.html#/contratos'); await c.wait_for_selector('.cab [data-a=conAlta]')
        # la revisión se pide desde un mes antes de que toque (decidido el 15-11-2026): recién dado de alta, aún no
        cn = await c.evaluate("Oficio.estado().contratos.slice().sort((a,b)=>b.t-a.t)[0].id")
        es(await c.locator(f'#conAl [data-a=conRev][data-c="{cn}"]').count() == 0, 'un contrato recién dado de alta aún no pide su revisión: toca al cumplir el año')
        # once meses después: se adelanta su año en lo guardado (la app lo vuelve a leer al cambiar de pantalla)
        await c.evaluate("(()=>{const k='oficio:'+Oficio.N.id,S=JSON.parse(localStorage.getItem(k)),K=Oficio.K,h=K.madrid(Date.now()).date,C=S.contratos.slice().sort((a,b)=>b.t-a.t)[0];C.per[0].de=K.masDias(h,-340);C.per[0].a=K.masDias(h,24);S.v++;localStorage.setItem(k,JSON.stringify(S))})()")
        await c.evaluate("location.hash='#/cobros'"); await c.evaluate("location.hash='#/contratos'"); await c.wait_for_selector(f'#conAl [data-a=conRev][data-c="{cn}"]')
        await c.click(f'#conAl [data-a=conRev][data-c="{cn}"]'); es(await toast(c, 'Aviso de la revisión creado'), 'once meses después, desde «Contratos» se crea el aviso de la revisión')
        await c.wait_for_selector('#conB'); es('la revisión y el desplazamiento van incluidos' in await texto(c, '#conB'), 'y ese aviso lleva la revisión incluida')
        await c.goto(B + 'app.html#/contratos/lista'); await c.wait_for_selector('.cont')
        # desde el 15-11-2026, una fila por contrato; lo que se hace con él, dentro, al tocarlo
        es(await c.locator('.cont [data-a=conBaja]').count() == 0, 'en la lista no hay ningún «Dar de baja» a mano')
        await c.click(f'.cont[data-c="{con}"]'); await c.wait_for_selector('dialog.hoja [data-a=conFac]')
        es(await c.locator('dialog.hoja [data-a=conBaja]').count() == 1, 'cada contrato se puede dar de baja, desde dentro')
        await c.click('dialog.hoja [data-a=conFac]')
        es(await toast(c, 'Copiado') or await toast(c, 'No se ha podido copiar'), 'copiar los datos para facturar la cuota dice qué ha pasado')

        # ---------- 9. la urgencia: en cuánto llega cada uno, y que la prisa no se cobra (25-12-2026) ----------
        cp1 = await c.evaluate("Object.keys(OFICIO_NEGOCIO.zonas.cp)[0]")
        r = await c.evaluate("Oficio.hacer({tipo:'pedir',av:'fuga',origen:'llamada',cli:{nombre:'Urge',apellidos:'Prisa',tel:'611000031',dir:'C/ Urgencia 1',cp:'" + cp1 + "'}},{rol:'centralita',id:'oficina'})")
        uu = r.get('id'); await c.goto(B + f'app.html#/aviso/{uu}'); await c.wait_for_selector('.tecs')
        tq = await texto(c, '.tecs')
        es('llega en ~' in tq and ('el que antes llega' in tq or 'llegaría tarde' in tq or 'fuera de su horario' in tq), '«¿Quién va?» dice en cuánto llega cada uno a la urgencia y cuál llega antes')
        cu = await texto(c, '.cita')
        es('Si se empieza ahora, tarifa normal. Se decide al firmar el presupuesto.' in cu and '€' not in cu, f'y en «Cuándo», la tarifa que tocaría ahora y que se decide al firmar: la prisa no se cobra ({cu!r})')
        await c.goto(B + 'app.html#/bandeja'); await c.wait_for_selector('#urgAhora')
        es('Para una urgencia ahora' in await texto(c, '#urgAhora'), 'la bandeja dice quién puede ir a una urgencia ahora')
        # los tres técnicos están trabajando (el de la muestra y los de antes): el del contrato acaba el suyo y queda libre
        await t5.evaluate(f"Oficio.hacer({{tipo:'terminar',id:'{ut}',modo:'efectivo',firma:'M1 1L20 20L40 10L60 30L80 12'}},{{rol:'tecnico',id:'{tt}'}})")
        await c.reload(); await c.wait_for_selector('#urgAhora')   # lo que han hecho otras pestañas
        tu = await c.evaluate(f"(()=>{{const K=OficioNucleo,cfg=K.cfgDe(OFICIO_NEGOCIO),S=Oficio.estado(),A=S.avisos.find(a=>a.id==='{uu}');const libre=x=>!S.avisos.some(y=>y.tec===x&&(y.e==='camino'||y.e==='curso')),L=K.llegadas(S,cfg,A.cli.dis,Date.now(),A.av).filter(x=>!x.choca&&!x.fuera&&libre(x.tec));return L.length?L[0].tec:Object.keys(cfg.tec).find(libre)}})()")
        await c.evaluate(f"Oficio.hacer({{tipo:'asignar',id:'{uu}',tec:'{tu}'}},{{rol:'centralita',id:'oficina'}})")
        t6 = oye(await ctx.new_page(), 'técnico, urgencia'); await t6.goto(B + f'app.html?papel=tecnico&tec={tu}#/aviso/{uu}'); await t6.wait_for_selector('[data-a=voy]')
        await t6.click('[data-a=voy]'); await t6.wait_for_selector('[data-a=empezar]'); await t6.click('[data-a=empezar]'); await t6.wait_for_selector('#pL'); await t6.wait_for_timeout(250)
        pl6 = await texto(t6, '#pL'); ini6 = await t6.evaluate("(Oficio.cfg.av.fuga.ini||[]).map(l=>Oficio.cfg.cat[l.k].t)")
        es(await t6.locator('#pL li').count() == len(ini6) and all(x in pl6 for x in ini6) and '%' not in pl6 and 'Tarifa normal.' == await texto(t6, '#pR'), f'el presupuesto de la urgencia lleva lo de su avería y nada más, a tarifa normal ({pl6[:90]!r})')
        await t6.keyboard.press('Escape')
        await c.goto(B + 'app.html#/cobros/caja'); await c.wait_for_selector('.cifras')
        es(await c.locator('#urgMes').count() == 0 and 'OOOX' not in await texto(c, 'main') and 'suplemento' not in (await texto(c, 'main')).lower(), 'en «Cobros» ya no hay nada que cobrar por las urgencias')
        k9 = oye(await ctx.new_page(), 'cita, urgencia'); await k9.goto(B + 'cita.html'); await k9.wait_for_selector('#urgLead')
        tl = await texto(k9, '#urgLead'); ul = await k9.get_attribute('#urgLead a', 'href')
        es(tl.strip() == '¿No puedes esperar? Contrata el servicio urgente' and ul == './', 'la página de citas: debajo del título, «¿No puedes esperar? Contrata el servicio urgente», que lleva a la portada (allí se llama)')

        # ---------- 9 bis. el recargo de noche: lo decide la hora de empezar, se lee antes de firmar y queda en los papeles (25-12-2026) ----------
        xn = await br.new_context(viewport={'width': 390, 'height': 844}, locale='es-ES', timezone_id='Europe/Madrid'); await pon_hora(xn, '2026-11-17T21:50:00+01:00')
        cn = oye(await xn.new_page(), 'oficina, de noche'); await cn.goto(B + 'app.html#/bandeja'); await cn.wait_for_selector('#nav a')
        r = await cn.evaluate(CREA + "('fuga',false,'611000061','C/ Verdi 61')"); nid, ntec = r.get('id'), r.get('tec'); es(bool(nid), f'a las 21:50 entra una urgencia y hay quien vaya ({r})')
        await cn.goto(B + f'app.html#/aviso/{nid}'); await cn.wait_for_selector('.cita'); es('Si se empieza ahora, tarifa normal.' in await texto(cn, '.cita'), 'a las 21:50 la oficina lee «tarifa normal»')
        tn = oye(await xn.new_page(), 'técnico, de noche'); await tn.goto(B + f'app.html?papel=tecnico&tec={ntec}#/aviso/{nid}'); await tn.wait_for_selector('[data-a=voy]'); await tn.click('[data-a=voy]'); await tn.wait_for_selector('[data-a=empezar]')
        await tn.click('[data-a=empezar]'); await tn.wait_for_selector('dialog[open] #pL'); await tn.wait_for_timeout(200)
        t0 = await texto(tn, '#pR'); p0 = await texto(tn, '#pT .num'); await tn.keyboard.press('Escape'); await tn.wait_for_timeout(200)
        await pon_hora(xn, '2026-11-17T22:10:00+01:00')
        await tn.click('[data-a=empezar]'); await tn.wait_for_selector('dialog[open] #pL'); await tn.wait_for_timeout(200)
        t1 = await texto(tn, '#pR'); l1 = await tn.evaluate("[...document.querySelectorAll('#pL li .lt')].map(e=>e.textContent)")
        es(t0 == 'Tarifa normal.' and t1.startswith('De noche: un 40 % más en la mano de obra'), f'el mismo presupuesto, a las 21:50 y a las 22:10: el recargo lo decide la hora de empezar ({t0!r} → {t1!r})')
        es(sum('con el 40 % de noche' in x for x in l1) == 1 and any(x.startswith('Mano de obra') and 'con el 40 % de noche' in x for x in l1), f'solo la mano de obra lleva el recargo; ni el desplazamiento ni el material ({l1})')
        await hoja_hasta(tn, '#pF'); await tn.wait_for_timeout(250); f1 = await texto(tn, '#pT2')
        es('Empezamos en cuanto firmes y tardaremos de 1 h 10 min a 2 h. Este precio vale hasta el 17-12-2026.' in f1, f'antes de firmar, el cliente lee cuándo se empieza, lo que se tarda y hasta cuándo vale el precio ({f1!r})')
        es('La mano de obra y los trabajos a precio fijo llevan un 40 % más por ser de noche (de 22 a 6 h).' in f1, f'antes de firmar, el cliente lee cuánto es el recargo y por qué ({f1!r})')
        await firma(tn, '#pF'); await tn.click('#pOk'); await tn.wait_for_timeout(350)
        A = await cn.evaluate(AV + f"('{nid}')"); es(A and A['e'] == 'curso' and A['tot']['rec'] == 'noche' and A['tot']['total'] > 0, f"queda firmado con el recargo de noche ({A and A['tot'].get('rec')})")
        await cn.goto(B + f'app.html#/papel/{nid}/presupuesto'); await cn.wait_for_selector('.papel'); pp = await texto(cn, '.papel')
        es('recargo de noche' in pp.lower() and 'con el 40 % de noche' in pp and 'El material no lo lleva' in pp, 'el presupuesto firmado dice qué línea lleva el recargo y por qué')
        # de madrugada: se enseña con recargo, pero mientras firma deja de caber entero antes de las 6: baja el precio y se firma otra vez
        await pon_hora(xn, '2026-11-18T03:50:00+01:00')
        await tn.evaluate(f"Oficio.hacer({{tipo:'terminar',id:'{nid}',modo:'tarjeta'}},{{rol:'tecnico',id:'{ntec}'}})")
        r = await cn.evaluate(CREA + "('fuga',false,'611000062','C/ Verdi 62')"); mid2, mtec2 = r.get('id'), r.get('tec')
        await tn.goto(B + f'app.html?papel=tecnico&tec={mtec2}#/aviso/{mid2}'); await tn.reload(); await tn.wait_for_selector('[data-a=voy]'); await tn.click('[data-a=voy]'); await tn.wait_for_selector('[data-a=empezar]')
        await tn.click('[data-a=empezar]'); await tn.wait_for_selector('dialog[open] #pL'); await hoja_hasta(tn, '#pF'); await tn.wait_for_timeout(250); await firma(tn, '#pF')
        n0 = await texto(tn, '#pT2 .num'); await pon_hora(xn, '2026-11-18T04:20:00+01:00'); await tn.click('#pOk')
        ba = await toast(tn, 'Ya no toca recargo'); n1 = await texto(tn, '#pT2 .num'); A = await cn.evaluate(AV + f"('{mid2}')")
        eu = lambda s: float(s.replace('€', '').replace('.', '').replace(',', '.').strip() or 0)
        es(ba and eu(n1) < eu(n0) and await tn.locator('#pOk').is_disabled() and A['e'] == 'camino', f'si mientras firma deja de tocar el recargo, el precio baja y hay que firmar el nuevo ({n0} → {n1})')
        await firma(tn, '#pF'); await tn.click('#pOk'); await tn.wait_for_timeout(350); A = await cn.evaluate(AV + f"('{mid2}')")
        es(A['pres']['total'] <= round(eu(n1) * 100), 'y nunca más de lo firmado')
        es(A['e'] == 'curso' and A['tot']['rec'] == '' and abs(A['tot']['total'] / 100 - eu(n1)) < .01, f"y queda a tarifa normal, con lo que ha firmado ({A['tot']['total'] / 100} €)")
        # la hoja abierta a las 21:58 y firmada a las 22:01 no sube sola: se queda con el precio que ha visto y firmado
        await pon_hora(xn, '2026-11-18T21:20:00+01:00'); await tn.evaluate(f"Oficio.hacer({{tipo:'terminar',id:'{mid2}',modo:'tarjeta'}},{{rol:'tecnico',id:'{mtec2}'}})")
        r = await cn.evaluate(CREA + "('fuga',false,'611000063','C/ Verdi 63')"); aid3, tec3 = r.get('id'), r.get('tec')
        await pon_hora(xn, '2026-11-18T21:57:30+01:00')
        await tn.goto(B + f'app.html?papel=tecnico&tec={tec3}#/aviso/{aid3}'); await tn.reload(); await tn.wait_for_selector('[data-a=voy]'); await tn.click('[data-a=voy]'); await tn.wait_for_selector('[data-a=empezar]')
        await tn.click('[data-a=empezar]'); await tn.wait_for_selector('dialog[open] #pL'); await hoja_hasta(tn, '#pF'); await tn.wait_for_timeout(250); await firma(tn, '#pF'); v0 = await texto(tn, '#pT2 .num')
        await pon_hora(xn, '2026-11-18T22:01:00+01:00'); await tn.click('#pOk'); await tn.wait_for_timeout(350); A = await cn.evaluate(AV + f"('{aid3}')")
        es(A['e'] == 'curso' and A['tot']['rec'] == '' and abs(A['tot']['total'] / 100 - eu(v0)) < .01, f"abierta a las 21:58 y firmada a las 22:01: se guarda lo firmado ({v0} · {A['tot']['total'] / 100} €)")
        await xn.close()

        # ---------- 10. el tablero del día: todo el equipo en el mismo eje de horas, y a qué hora llegaría cada uno a una cita ----------
        rc = await c.evaluate(f"Oficio.hacer({{tipo:'pedir',av:'grifo',origen:'llamada',cli:{{nombre:'Tablero',apellidos:'Prueba',tel:'611000041',dir:'C/ Tablero 1',cp:'{cp1}'}},cita:{{dia:'{dia}',fr:OficioNucleo.franjasDe(Oficio.estado(),OficioNucleo.cfgDe(OFICIO_NEGOCIO),'{dia}',Date.now()).find(f=>f.okOf).id}}}},{{rol:'centralita',id:'oficina'}})")
        es(rc.get('ok'), f'se pide una cita para el día del tablero ({rc})')
        await c.goto(B + f'app.html#/aviso/{rc.get("id")}'); await c.wait_for_selector('.tecs')
        tq = await texto(c, '.tecs')
        es('llegaría hacia las' in tq or 'no le da tiempo en esa franja' in tq, '«¿Quién va?» de una cita dice a qué hora llegaría cada uno, con lo que ya lleva ese día')
        await c.goto(B + f'app.html#/equipo/{dia}'); await c.wait_for_selector('.tab')
        nt = await c.evaluate("OFICIO_NEGOCIO.tecnicos.length")
        es(await c.locator('.tab .tabf').count() == nt + 1, 'el tablero tiene una fila por técnico, con las horas arriba')
        asig = await c.evaluate(f"Oficio.estado().avisos.filter(a=>a.cita&&a.cita.dia==='{dia}'&&a.tec&&a.e!=='cancelado').map(a=>a.id)")
        vis = await c.evaluate("[...document.querySelectorAll('.tab .dj')].map(a=>a.getAttribute('href').split('/').pop())")
        es(asig and all(x in vis for x in asig), f'cada cita con técnico de ese día sale en su fila del tablero ({len(asig)})')
        es(await c.locator('.tecd .dtx').count() >= 1, 'y en cada técnico, en palabras, sus trabajos y sus ratos libres')
        ru = await c.evaluate(f"Oficio.hacer({{tipo:'pedir',av:'atasco',origen:'llamada',cli:{{nombre:'Bandeja',apellidos:'Propuesta',tel:'611000042',dir:'C/ Bandeja 2',cp:'{cp1}'}}}},{{rol:'centralita',id:'oficina'}})")
        await c.goto(B + 'app.html#/bandeja'); await c.wait_for_selector('#urgAhora')
        hay = await c.evaluate(f"(()=>{{const K=OficioNucleo,S=Oficio.estado(),A=S.avisos.find(a=>a.id==='{ru.get('id')}');return !!K.urgenciaAhora(Object.assign({{}},S,{{avisos:S.avisos.filter(x=>x.id!==A.id)}}),K.cfgDe(OFICIO_NEGOCIO),A.cli.dis,Date.now(),A.av)}})()")
        fu = await c.locator(f'a[href="#/aviso/{ru.get("id")}"]').first.inner_text()
        es(('antes llega' in fu.lower()) == hay, 'en la bandeja, cada urgencia sin repartir dice quién llegaría antes y en cuánto (si ahora hay alguien)')

        # ---------- 11. el seguimiento (15-11-2026, noche): el técnico apunta si el cliente quiere que le avisen cuando toque volver,
        # y el presupuesto que no se acepta queda guardado para preguntar por él a los tres días ----------
        LIBRE = """(()=>{const S=Oficio.estado(),T=Object.keys(OficioNucleo.cfgDe(OFICIO_NEGOCIO).tec),C={rol:'centralita',id:'oficina'};
          let t=T.find(x=>!S.avisos.some(a=>a.tec===x&&(a.e==='camino'||a.e==='curso')));
          if(!t){t=T[0];const A=S.avisos.find(a=>a.tec===t&&(a.e==='camino'||a.e==='curso'));if(A.e==='camino')Oficio.hacer({tipo:'ausente',id:A.id},{rol:'tecnico',id:t});else Oficio.hacer({tipo:'terminar',id:A.id,modo:'tarjeta'},{rol:'tecnico',id:t})}
          return t})()"""
        def nuevo_aviso(tel, av):
            return f"""(()=>{{const C={{rol:'centralita',id:'oficina'}},r=Oficio.hacer({{tipo:'pedir',av:'{av}',origen:'llamada',cli:{{nombre:'Seguimiento',apellidos:'Prueba',tel:'{tel}',dir:'C/ Seguimiento 11',cp:'{cp1}'}}}},C);if(!r.ok)return r;return r}})()"""
        st = await c.evaluate(LIBRE); ra = await c.evaluate(nuevo_aviso('611000051', 'otra')); sid = ra.get('id')
        r1 = await c.evaluate(f"Oficio.hacer({{tipo:'asignar',id:'{sid}',tec:'{st}'}},{{rol:'centralita',id:'oficina'}})")
        r2 = await c.evaluate(f"Oficio.hacer({{tipo:'voy',id:'{sid}'}},{{rol:'tecnico',id:'{st}'}})")
        r3 = await c.evaluate(f"Oficio.hacer({{tipo:'empezar',id:'{sid}',pres:{{lineas:[{{k:'desp'}},{{k:'revinst'}}],firma:'M10 10L60 40L110 12L160 44',pide:true}}}},{{rol:'tecnico',id:'{st}'}})")
        es(r1.get('ok') and r2.get('ok') and r3.get('ok'), f'una revisión de la instalación, en marcha ({r1} {r2} {r3})')
        await c.goto(B + f'app.html?papel=tecnico&tec={st}#/aviso/{sid}'); await c.wait_for_selector('[data-a="terminar"]')
        await c.click('[data-a="terminar"]'); await c.wait_for_selector('#tM')
        await c.click('dialog.hoja [data-modo="tarjeta"]'); await hoja_hasta(c, '#tAv')   # paso a paso (20-11-2026): cómo paga, si le avisamos y la firma
        ta = await texto(c, '#tAv')
        es('Avisarle cuando toque volver' in ta and 'revisión de la instalación' in ta and 'un año' in ta and not await c.locator('#tAvi').is_checked(), 'al cerrar una revisión, el técnico puede apuntar que el cliente quiere que le avisen cuando toque (sin marcar)')
        await c.check('#tAvi'); await hoja_hasta(c, '#tOk'); await c.click('#tOk'); await c.wait_for_timeout(300)
        pr = await c.evaluate(f"(()=>{{const A=Oficio.estado().avisos.find(a=>a.id==='{sid}');return {{e:A.e,k:A.prox&&A.prox.k,m:A.msgs.some(m=>m.k==='proxima'),s:A.msgs.some(m=>m.k==='seguimiento')}}}})()")
        es(pr['e'] == 'hecho' and pr['k'] == 'revinst' and pr['m'] and pr['s'], f'con la casilla, queda apuntado cuándo toca volver y su aviso, además del seguimiento ({pr})')
        st = await c.evaluate(LIBRE); rb = await c.evaluate(nuevo_aviso('611000052', 'grifo')); nid = rb.get('id')
        await c.evaluate(f"Oficio.hacer({{tipo:'asignar',id:'{nid}',tec:'{st}'}},{{rol:'centralita',id:'oficina'}})"); await c.evaluate(f"Oficio.hacer({{tipo:'voy',id:'{nid}'}},{{rol:'tecnico',id:'{st}'}})")
        await c.goto(B + f'app.html?papel=tecnico&tec={st}#/aviso/{nid}'); await c.wait_for_selector('[data-a="empezar"]')
        await c.click('[data-a="empezar"]'); await c.wait_for_selector('dialog[open] #pL'); await hoja_hasta(c, '#pNo'); await c.click('#pNo')   # «No acepta el precio» sale con el precio
        await c.wait_for_selector('dialog.hoja [data-modo="efectivo"]'); await c.click('dialog.hoja [data-modo="efectivo"]'); await c.click('#nOk'); await c.wait_for_timeout(300)
        nb = await c.evaluate(f"(()=>{{const A=Oficio.estado().avisos.find(a=>a.id==='{nid}');return {{e:A.e,st:A.sinTrabajo,tot:A.noPres&&A.noPres.total,n:A.noPres&&A.noPres.lin.length,m:A.msgs.some(m=>m.k==='presupuesto')}}}})()")
        es(nb['e'] == 'hecho' and nb['st'] and (nb['tot'] or 0) > 0 and (nb['n'] or 0) >= 1 and nb['m'], f'si no acepta el precio, el presupuesto que vio queda guardado y su mensaje sale a los tres días ({nb})')

        # ---------- 12. la furgoneta (16-11-2026): Laia lleva la cuenta, Omar empieza; lo usado se descuenta y la oficina lo ve ----------
        x2 = await br.new_context(viewport={'width': 390, 'height': 844}, locale='es-ES', timezone_id='Europe/Madrid', has_touch=True, is_mobile=True); await pon_hora(x2)
        st = "(tec=>{const F=(Oficio.estado().furgos||{})[tec];return F?JSON.parse(JSON.stringify(F)):null})"
        # con su marco (20-11-2026): «Para los trabajos», «Para reponer» y «Lo que llevas»; «He cargado», arriba, y «Contar», con lo que lleva
        f = oye(await x2.new_page(), 'furgoneta'); await f.goto(B + 'app.html?papel=tecnico&tec=laia#/furgo'); await f.wait_for_selector('#fgDia')
        pes = await f.locator('.fija .pestas a').all_inner_texts()
        es(len(pes) == 3 and pes[1].startswith('Para reponer') and await f.locator('#fgCarga').is_visible(), f'la furgoneta va en tres pestañas, con «He cargado» arriba ({pes})')
        await f.click('.pestas [data-pesta=reponer]'); await f.wait_for_selector('#fgRep')
        es('Tu furgoneta' in await texto(f, 'main h1') and 'Llave de escuadra' in await texto(f, '#fgRep') and 'Tramo de tubería' in await texto(f, '#fgRep')
           and await f.locator('#nav a[href="#/furgo"] .n').count() == 1, 'Laia ve su furgoneta: lo que toca reponer y el número en el menú')
        sw = await f.evaluate("document.documentElement.scrollWidth<=innerWidth+1"); es(sw, 'la furgoneta cabe en un móvil, sin salirse')
        await f.click('#fgCarga'); await f.wait_for_selector('#fzF')
        es(await f.input_value('#fz_llave') == '4' and await f.input_value('#fz_tubo') == '3' and await f.input_value('#fz_juntas') == '0', '«He cargado» ya trae puesto lo que toca reponer')
        es(await f.evaluate("document.querySelector('dialog[open]').scrollWidth<=document.querySelector('dialog[open]').clientWidth+1"), 'la hoja de cargar cabe en el móvil')
        await f.click('button[form=fzF]')
        F1 = await f.evaluate(st + "('laia')")
        es(await toast(f, 'Apuntado') and F1['st']['llave'] == 6 and F1['st']['tubo'] == 4 and 'Nada por reponer' in await texto(f, '#fgRep'), f'lo cargado se suma y ya no hay nada que reponer ({F1["st"]})')
        await f.click('.pestas [data-pesta=lleva]'); await f.click('[data-a=fContar]'); await f.wait_for_selector('#fzF'); lat0 = int(await f.input_value('#fz_latig'))   # «Contar», con lo que lleva
        for _ in range(lat0 - 2): await f.click('[data-fz=latig][data-d="-1"]')
        await f.click('button[form=fzF]')
        F2 = await f.evaluate(st + "('laia')")
        es(await toast(f, 'Recuento guardado: 1 cosa cambiada') and F2['st']['latig'] == 2 and F2['cnt'] > F1['cnt'], f'el recuento deja lo que hay de verdad ({lat0} → {F2["st"].get("latig")})')
        await f.goto(B + 'app.html?papel=tecnico&tec=laia#/hoy/material'); await f.wait_for_selector('#mHoy')
        es('Lo llevas todo en la furgoneta' in await texto(f, '#mHoy'), 'en «Hoy», Laia ve que lo lleva todo para su trabajo')
        r = await f.evaluate("Oficio.hacer({tipo:'terminar',id:'R-0141',modo:'tarjeta'},{rol:'tecnico',id:'laia'})")
        F3 = await f.evaluate(st + "('laia')"); A1 = await f.evaluate(AV + "('R-0141')")
        es(r.get('ok') and F3['st']['latig'] == 1 and any(h['txt'].startswith('Descontado de la furgoneta: 1 × Latiguillos') for h in A1['h']), 'al terminar, el latiguillo usado sale de su furgoneta y queda en el aviso')
        await f.goto(B + 'app.html?papel=tecnico&tec=laia#/furgo/laia/lleva'); await f.wait_for_selector('#fgMov')
        await f.click('#fgMov summary')
        es('R-0141: 1 × Latiguillos' in await f.locator('#fgMov').inner_text(), 'y en los movimientos de la furgoneta')
        o = oye(await x2.new_page(), 'omar'); await o.goto(B + 'app.html?papel=tecnico&tec=omar#/furgo'); await o.wait_for_selector('#fgNo')
        await o.click('#fgNo [data-a=fSi]'); await o.wait_for_selector('#fzF')
        es(await toast(o, 'Ahora cuenta') and await o.input_value('#fz_juntas') == '0', 'Omar empieza a llevar la cuenta y se le abre el recuento')
        await o.fill('#fz_juntas', '7'); await o.click('button[form=fzF]')
        F4 = await o.evaluate(st + "('omar')")
        rp4 = await o.locator('.pestas [data-pesta=reponer] .n').count()
        es(await toast(o, 'Recuento guardado') and F4['on'] and F4['st'] == {'juntas': 7} and rp4 == 1, f'su primer recuento, y le sale lo que toca reponer ({F4["st"]})')
        c2 = oye(await x2.new_page(), 'oficina, furgonetas'); await c2.goto(B + 'app.html#/bandeja/hacer'); await c2.wait_for_selector('.alertas')
        al = ' | '.join(await c2.locator('.alertas').all_inner_texts())   # «Por hacer» va en dos listas: «Ahora» y «Después»
        es('cosas por reponer' in al and ('Omar' in al or '2 furgonetas' in al), f'la oficina ve en «Por hacer» lo que toca reponer ({al[:160]!r})')
        await c2.goto(B + 'app.html#/equipo'); await c2.wait_for_selector('.tecds')
        es('Ver la furgoneta' in await texto(c2, '.tecd[data-tec="laia"] .fgq') and 'por reponer' in await texto(c2, '.tecd[data-tec="omar"] .fgq'), 'en «Equipo», la furgoneta de quien lleva la cuenta')
        await c2.goto(B + 'app.html#/furgo/omar/lleva'); await c2.wait_for_selector('#fgSt')
        es('Furgoneta de Omar' in await texto(c2, 'main h1') and '7' in await texto(c2, '#fgSt'), 'la oficina abre la furgoneta de Omar')
        await c2.click('#fgCarga'); await c2.wait_for_selector('#fzF'); await c2.click('button[form=fzF]')
        es(await toast(c2, 'Apuntado') and await c2.locator('.pestas [data-pesta=reponer] .n').count() == 0 and (await c2.evaluate(st + "('omar')"))['h'][-1]['q'] == 'Centralita', 'la oficina carga lo que faltaba y queda apuntado que fue ella')
        await o.goto(B + 'app.html?papel=tecnico&tec=omar#/furgo/omar/lleva'); await o.wait_for_selector('[data-a=fNo]')
        await o.click('[data-a=fNo]'); await o.wait_for_selector('#fzNo'); await o.click('#fzNo')
        es(await toast(o, 'ya no se lleva la cuenta') and 'Se queda guardado lo último que había' in await texto(o, '#fgNo') and (await o.evaluate(st + "('omar')"))['on'] is False, 'Omar deja de llevar la cuenta: lo apuntado se queda guardado')
        await x2.close()

        es(not errores, 'sin errores en la consola ni archivos que falten: ' + '; '.join(errores[:4]))
        await br.close()
    webkit_linux.resumen_rarezas()
    print(('MAL' if fallos else 'BIEN') + f': {ok} comprobaciones pasan' + (f', {len(fallos)} fallan.' if fallos else '.'))
    sys.exit(1 if fallos else 0)

asyncio.run(main())
