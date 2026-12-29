import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchPublicTags } from '../../services/publicContentService';

function normalizeRoutePath(raw = '/', { isPrefix = false } = {}) {
  let p = String(raw || '/').split('?')[0].split('#')[0].trim().toLowerCase();
  if (!p) return '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (!isPrefix && p !== '/' && !p.endsWith('/') && !/\.[a-z0-9]{1,8}$/i.test(p)) {
    p = `${p}/`;
  }
  return p;
}

function matchesTargeting(targeting, pathname = '/') {
  const normPath = normalizeRoutePath(pathname);
  if (normPath === '/admin/' || normPath.startsWith('/admin/')) {
    return false;
  }
  const mode = targeting?.mode || 'all';
  const paths = Array.isArray(targeting?.paths) ? targeting.paths : [];
  if (mode === 'all' || paths.length === 0) return true;

  const matched = paths.some((rawPattern) => {
    const pattern = String(rawPattern || '').trim().toLowerCase();
    if (!pattern) return false;
    if (pattern.endsWith('*')) {
      const prefix = normalizeRoutePath(pattern.slice(0, -1), { isPrefix: true });
      return normPath.startsWith(prefix);
    }
    return normPath === normalizeRoutePath(pattern);
  });

  return mode === 'include' ? matched : !matched;
}

function cloneExecutableNode(node, tagId) {
  if (node.nodeType === Node.ELEMENT_NODE && node.tagName.toLowerCase() === 'script') {
    const script = document.createElement('script');
    for (const attr of node.attributes) {
      script.setAttribute(attr.name, attr.value);
    }
    if (node.textContent) {
      script.textContent = node.textContent;
    }
    script.setAttribute('data-wcd-dynamic-tag', tagId);
    return script;
  }

  const clone = node.cloneNode(true);
  if (clone.nodeType === Node.ELEMENT_NODE) {
    clone.setAttribute('data-wcd-dynamic-tag', tagId);
  }
  return clone;
}

function mountTagSnippet(tag) {
  const tagId = String(tag._id);
  const template = document.createElement('template');
  template.innerHTML = tag.code || '';

  const nodes = Array.from(template.content.childNodes)
    .filter(
      (n) =>
        n.nodeType === Node.ELEMENT_NODE ||
        (n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0)
    )
    .map((n) => cloneExecutableNode(n, tagId));

  if (nodes.length === 0) return [];

  if (tag.placement === 'head') {
    nodes.forEach((node) => document.head.appendChild(node));
  } else if (tag.placement === 'body_start') {
    const anchor = document.body.firstChild;
    nodes.forEach((node) => document.body.insertBefore(node, anchor));
  } else {
    nodes.forEach((node) => document.body.appendChild(node));
  }

  return nodes;
}

function unmountNodes(nodes = []) {
  for (const node of nodes) {
    if (node?.parentNode) {
      node.parentNode.removeChild(node);
    }
  }
}

export default function TagInjector() {
  const { pathname } = useLocation();
  const [tags, setTags] = useState([]);
  const mountedMapRef = useRef(new Map()); // tagId -> { nodes, isGlobal }
  const ssrIdsRef = useRef(null);
  const loadedOnceRef = useRef(false);
  const wasAdminRef = useRef(false);

  useEffect(() => {
    const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
    if (isAdmin) {
      wasAdminRef.current = true;
      return;
    }

    const leftAdmin = wasAdminRef.current;
    wasAdminRef.current = false;
    if (loadedOnceRef.current && !leftAdmin) return;

    let active = true;
    loadedOnceRef.current = true;
    fetchPublicTags()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setTags(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!tags.length) return;
    if (ssrIdsRef.current === null) {
      const initial =
        typeof window !== 'undefined' && Array.isArray(window.__WCD_SSR_TAGS__)
          ? window.__WCD_SSR_TAGS__.map(String)
          : [];
      ssrIdsRef.current = new Set(initial);
    }
    const isAdmin =
      pathname === '/admin' || pathname.startsWith('/admin/');
    const mountedMap = mountedMapRef.current;
    const ssrIds = ssrIdsRef.current;

    if (isAdmin) {
      for (const [id, entry] of mountedMap.entries()) {
        if (!entry.isGlobal) {
          unmountNodes(entry.nodes);
          mountedMap.delete(id);
        }
      }
      return;
    }

    const desiredIds = new Set();

    for (const tag of tags) {
      const id = String(tag._id);
      if (!matchesTargeting(tag.targeting, pathname)) continue;
      desiredIds.add(id);

      // Skip scripts already rendered by SSR on initial page load
      if (ssrIds.has(id)) continue;

      if (!mountedMap.has(id)) {
        const nodes = mountTagSnippet(tag);
        mountedMap.set(id, {
          nodes,
          isGlobal: !tag.targeting || tag.targeting.mode === 'all',
        });
      }
    }

    // Remove route-scoped dynamic tags that no longer match this route
    for (const [id, entry] of mountedMap.entries()) {
      if (!desiredIds.has(id) && !entry.isGlobal) {
        unmountNodes(entry.nodes);
        mountedMap.delete(id);
      }
    }
  }, [tags, pathname]);

  return null;
}
