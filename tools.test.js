import test from 'node:test';import assert from 'node:assert/strict';
import {encode64,decode64,convertRadix,slug,parseColor,randomPassword} from './tools.js';
test('Unicode Base64 round trip',()=>{for(const text of ['Hello','你好 👋','', 'é\n漢字'])assert.equal(decode64(encode64(text)),text);assert.throws(()=>decode64('%%%'));});
test('large and signed integer conversion',()=>{assert.equal(convertRadix('ffffffffffffffff',16),18446744073709551615n);assert.equal(convertRadix('-101',2),-5n);assert.throws(()=>convertRadix('102',2));assert.throws(()=>convertRadix('',10));});
test('color normalization and validation',()=>{assert.deepEqual(parseColor('#f00'),{hex:'#ff0000',rgb:'rgb(255, 0, 0)',hsl:'hsl(0, 100%, 50%)'});assert.equal(parseColor('rgb(0, 0, 0)').hsl,'hsl(0, 0%, 0%)');assert.throws(()=>parseColor('rgb(256,0,0)'));});
test('slug Unicode and punctuation',()=>{assert.equal(slug(' Hello 世界!!  Test '),'hello-世界-test');});
test('password length, allowed characters and required groups',()=>{for(let i=0;i<100;i++){const p=randomPassword(20,['ABC','xyz','012','!?']);assert.equal(p.length,20);assert.match(p,/^[ABCxyz012!?]+$/);for(const pattern of [/[ABC]/,/[xyz]/,/[012]/,/[!?]/])assert.match(p,pattern);}assert.throws(()=>randomPassword(20,[]));assert.throws(()=>randomPassword(3,['abc']));});
