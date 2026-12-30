import a from 'node:assert';import {productScope,PRODUCTS} from '../api/_lib/products.js';
a.equal(Object.keys(PRODUCTS).length,3);a.equal(productScope('business','business').allowed,true);
a.equal(productScope('saas','business').allowed,false);a.equal(productScope('portal','portal').journal,'portal_audit');
a.equal(productScope('x','x').allowed,false);console.log('products244 OK');
