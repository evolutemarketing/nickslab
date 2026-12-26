window.NICKS_PRODUCTS_READY = (async () => {
  const fallback = Array.isArray(window.NICKS_PRODUCTS) ? window.NICKS_PRODUCTS : [];
 let configured = false;
 try {
   const { config } = await import('./firebase-config.js');
  if (!config || !config.apiKey) return;
  configured = true;
  const { initializeApp, getApps } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
  const { getFirestore, doc, getDoc, collection, getDocs, query, where } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js');
  const db = getFirestore(getApps()[0] || initializeApp(config));
  const marker = await getDoc(doc(db, 'settings', 'catalogue'));
  if (!marker.exists() || marker.data().initialized !== true) return;
  const snapshot = await getDocs(query(collection(db, 'products'), where('published', '==', true)));
  const originalOrder = new Map(fallback.map((p, i) => [p.id, i]));
   window.NICKS_PRODUCTS = snapshot.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (originalOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (originalOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER));
 } catch (error) {
   console.error('Firebase catalogue unavailable', error);
  window.NICKS_PRODUCTS = configured ? [] : fallback;
 }
})();
