window.__ModuleLoader__?.load?.({
  id: 'dsh-wuthering-waves-intro',
  factory: require => {
    const { createElement: h, useEffect, useRef, useState } = require('react');
    const version = '0.5.1';

    async function ensureRuntime(signal, ownedAssets) {
      if (window.__DSH_WUWA_INTRO__?.version === version) return;
      if (window.__DSH_WUWA_INTRO__ && !window.__DSH_WUWA_INTRO__.dispose) {
        throw new Error('请重新打开 DSH 以启用新版动画。');
      }
      const attach = (tag, filename) => new Promise((resolve, reject) => {
        if (signal.aborted) { reject(new Error('Cancelled')); return; }
        const element = document.createElement(tag);
        const url = `/dsh-wuthering-waves-intro/media/${filename}?v=${version}`;
        if (tag === 'link') { element.rel = 'stylesheet'; element.href = url; }
        else element.src = url;
        ownedAssets.add(element);
        const finish = error => {
          clearTimeout(timeout);
          signal.removeEventListener('abort', abort);
          element.onload = element.onerror = null;
          if (error) { element.remove(); ownedAssets.delete(element); reject(error); }
          else resolve();
        };
        const abort = () => finish(new Error('Cancelled'));
        const timeout = setTimeout(() => finish(new Error('动画组件加载超时')), 4500);
        element.onload = () => finish();
        element.onerror = () => finish(new Error('动画组件无法加载'));
        signal.addEventListener('abort', abort, { once: true });
        document.head.append(element);
      });
      // The normal path is the early host injection. This independent path also
      // works when a host changes the injection timing or omits that event.
      await attach('link', 'style.css');
      await attach('script', 'runtime.js');
      if (window.__DSH_WUWA_INTRO__?.version !== version) throw new Error('请重新打开 DSH 以加载动画。');
    }

    function Settings() {
      const [intro, setIntro] = useState(() => window.__DSH_WUWA_INTRO__);
      const [preferences, setPreferences] = useState(() => intro?.read());
      const [notice, setNotice] = useState('');
      const cancelPreview = useRef(null);
      useEffect(() => {
        const refresh = () => {
          const next = window.__DSH_WUWA_INTRO__;
          setIntro(next);
          setPreferences(next?.read());
        };
        window.addEventListener('dsh-wuwa-ready', refresh);
        return () => { window.removeEventListener('dsh-wuwa-ready', refresh); cancelPreview.current?.(); };
      }, []);
      if (!intro || !preferences) {
        return h('p', null, '请完全退出并重新打开 DSH，以加载入场动画。');
      }

      function save(change) {
        const next = { ...preferences, ...change };
        try {
          intro.save(next);
          setPreferences(next);
          setNotice('');
        } catch {
          setNotice('无法保存设置，请检查 DSH 的本地存储是否可用。');
        }
      }

      function preview() {
        setNotice('');
        cancelPreview.current = intro.play(preferences.character, {
          preview: true,
          mode: preferences.mode,
          onClose(reason) {
            cancelPreview.current = null;
            if (reason === 'unavailable' || reason === 'timeout') {
              setNotice(reason === 'timeout' ? '动画加载超时，可以再试一次或切换角色。' : '这段动画暂时无法播放，可以重试或切换角色。');
            }
          }
        });
      }

      return h('div', { className: 'dsh-wuwa-intro-settings' },
        h('div', { className: 'dsh-wuwa-intro-controls' },
          h('label', null, h('input', {
            type: 'checkbox',
            checked: preferences.enabled,
            onChange: event => save({ enabled: event.target.checked })
          }), '启动时播放'),
          h('button', { type: 'button', onClick: preview }, '预览所选角色')),
        h('label', { className: 'dsh-wuwa-intro-mode' }, '播放模式',
          h('select', { value: preferences.mode, onChange: event => save({ mode: event.target.value }) },
            h('option', { value: 'full' }, '完整播放'),
            h('option', { value: 'quick' }, '快速开场（约 3 秒）'))),
        h('p', { className: 'dsh-wuwa-intro-help' }, '时长包含线稿与退场效果，不含加载等待。点击画面或按 Esc 跳过；预览切到后台会暂停。'),
        notice && h('p', { role: 'status' }, notice),
        h('fieldset', null, h('legend', null, '选择角色'),
          h('div', { className: 'dsh-wuwa-intro-grid' }, intro.characters.map(({ id, name }) =>
            h('label', { key: id },
              h('input', {
                type: 'radio',
                name: 'dsh-wuwa-intro-character',
                value: id,
                checked: preferences.character === id,
                onChange: () => save({ character: id })
              }),
              h('span', { className: 'dsh-wuwa-intro-card' },
                h('img', { src: intro.media(id, 'webp'), alt: '', loading: 'lazy' }),
                h('span', null, name, h('small', null, `约 ${intro.plan(id, preferences.mode).totalSeconds.toFixed(1)} 秒`))))))));
    }

    function registerUpdateBadge(ctx, name, {createElement: h, useState, useEffect}) {
      const slot = 'plugins.detail.badge';
      const labels = {
        checking: '正在检查更新…', checked: '已是最新', updated: '已更新',
        disabled: '自动更新已关闭', unsupported: '仅支持手动更新', inactive: '仅桌面端自动更新',
        skipped: '更新检查失败', unlisted: '暂无可用更新', unavailable: '更新状态不可用'
      };
      function Badge() {
        const [view, setView] = useState(null);
        useEffect(() => {
          const lifetime = new AbortController();
          let timer;
          async function refresh() {
            try {
              const response = await fetch('/api/' + name + '/update-status', {
                headers: {'x-dsh-update-status':'1'}, cache:'no-store', mode:'same-origin',
                signal:AbortSignal.any([lifetime.signal, AbortSignal.timeout(6000)])
              });
              if (!response.ok) throw Error('status unavailable');
              const next = await response.json();
              if (lifetime.signal.aborted) return;
              setView(next);
              // Read only the local snapshot while work is in flight. Never trigger a release check.
              if (['checking','downloading','verifying'].includes(next.state)) timer = setTimeout(refresh, 1200);
            } catch {
              if (!lifetime.signal.aborted) setView({state:'unavailable'});
            }
          }
          refresh();
          return () => { lifetime.abort(); clearTimeout(timer); };
        }, []);
        if (!view) return null;
        const {state, version, time} = view;
        const message = {
          pending: '新版 v' + version + ' · 退出后安装',
          downloading: '发现新版 v' + version + ' · 下载中',
          verifying: '新版 v' + version + ' · 校验中',
          incompatible: '新版 v' + version + ' · DSH 不兼容'
        }[state] ?? labels[state] ?? labels.unavailable;
        const success = state === 'checked' || state === 'updated';
        const warn = ['skipped','incompatible','unavailable'].includes(state);
        const accent = success ? '#148050' : warn ? '#b46a08' : '#316edb';
        const emphasis = success || warn || ['pending','verifying','downloading'].includes(state);
        const icon = success ? 'M3 8l3 3 7-7' : warn ? 'M8 3v6m0 3v.5' : 'M8 13V3M3 8l5-5 5 5';
        return h('span', {
          role:'status', 'aria-live':'polite', 'data-update-state':state,
          title: message + (state === 'pending' ? '。请从托盘完全退出 DSH，下次启动生效。' : '') +
            (time ? ' · ' + new Date(time).toLocaleString() : ''),
          style:{ display:'inline-flex', alignItems:'center', gap:4, padding:'3px 9px', borderRadius:99,
            fontSize:12, fontWeight:500, lineHeight:'18px', maxWidth:'100%', overflowWrap:'anywhere',
            color:emphasis ? 'color-mix(in srgb, ' + accent + ' 72%, var(--dsw-alias-label-primary, currentColor))' : 'inherit',
            background: 'color-mix(in srgb, currentColor 10%, transparent)' }
        }, emphasis && h('svg',{width:14,height:14,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',
          strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,style:{flexShrink:0}},
          h('path',{d:icon})), message);
      }
      ctx.slots.inject(slot, () => ctx.slots.register({name:slot, id:name + '.update-status'}, ({subject}) =>
        subject?.kind === 'bundle' && subject.pkg?.name === name && subject.pkg.enabled ? h(Badge) : null));
    }

    async function apply(ctx) {
      const controller = new AbortController();
      const ownedAssets = new Set();
      let intro;
      ctx.on?.('dispose', () => {
        controller.abort();
        if (intro && window.__DSH_WUWA_INTRO__ === intro) intro.dispose();
        for (const element of ownedAssets) element.remove();
        ownedAssets.clear();
      });
      try {
        await ensureRuntime(controller.signal, ownedAssets);
        intro = window.__DSH_WUWA_INTRO__;
      } catch (error) {
        if (!controller.signal.aborted) console.warn('[鸣潮入场动画]', error);
      }
      if (controller.signal.aborted) return;
      if (typeof ctx.slots?.inject !== 'function' || typeof ctx.slots?.register !== 'function') {
        console.warn('[鸣潮入场动画] 设置入口暂不可用，启动动画仍独立运行。');
        return;
      }
      registerUpdateBadge(ctx, 'dsh-wuthering-waves-intro', {createElement:h, useState, useEffect});
      ctx.slots.inject('settings.section', () => ctx.slots.register({
        name: 'settings.section',
        id: 'wuthering-waves-intro',
        order: 30,
        label: () => '鸣潮入场动画'
      }, Settings));
      ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
        name: 'settings.section.icon',
        id: 'wuthering-waves-intro'
      }, ({ size = 16 }) => h('span', { style: { fontSize: size }, 'aria-hidden': 'true' }, '▷')));
    }

    return { inject: ['slots'], apply };
  }
});
