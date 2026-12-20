#!/usr/bin/env node
// Static syntax check for the HUD inline script; this compiles but never executes it.
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const html=await readFile(new URL('../hud/index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if(!scripts.length)throw new Error('HUD script block missing');
for(const [,source] of scripts)new vm.Script(source,{filename:'hud-inline.js'});
JSON.parse(await readFile(new URL('../library/registry.json',import.meta.url),'utf8'));
process.stdout.write('HUD script and library registry syntax: PASS\n');
