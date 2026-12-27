/** Persistence in localStorage. Every key keeps the 'or1811-' prefix, so existing saves stay valid. */

export const store={get(k,d){try{return JSON.parse(localStorage.getItem('or1811-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('or1811-'+k,JSON.stringify(v))}catch{}}};
