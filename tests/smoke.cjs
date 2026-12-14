// Optional offline browser test. Run from the repository root after installing Playwright.
'use strict';
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const target = path.resolve(process.argv[2] || path.join(root,'index.html'));
const out = path.join(root,'build','test');
const channel = process.env.BROWSER || 'chrome';
const prefix = path.join(out,channel);
fs.mkdirSync(out,{recursive:true});

async function check() {
  const browser = await chromium.launch({channel,headless:true});
  const errors = [];
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
    page.on('pageerror',error => errors.push(error.message));
    await page.context().setOffline(true);
    await page.goto(pathToFileURL(target).href);
    await page.waitForSelector('#save:enabled');
    assert.equal(await page.inputValue('#who'),'');
    assert.equal(await page.locator('#film').evaluate(v => v.duration),15);
    await page.fill('#who','远方的你');
    await page.fill('#words','圣诞快乐！\n愿你窗前有雪，\n身边有爱。');
    await page.locator('h2').first().click();
    await page.screenshot({path:prefix+'-desktop.png'});
    await page.setViewportSize({width:390,height:844});
    await page.screenshot({path:prefix+'-portrait.png',fullPage:true});
    await page.setViewportSize({width:1440,height:900});
    await page.click('#preview');
    await page.waitForFunction(()=>!film.paused && film.currentTime>.4);
    await page.click('#preview');
    await page.click('#sound');
    assert(await page.locator('#film').evaluate(v=>v.muted));
    await page.click('#save');
    await page.waitForFunction(()=>document.querySelector('progress').value>0);
    await page.click('#cancel');
    await page.waitForSelector('#save:enabled');
    assert.match(await page.textContent('#status'),/已取消/);
    const [download] = await Promise.all([
      page.waitForEvent('download',{timeout:240000}),
      page.click('#save')
    ]);
    assert.equal(download.suggestedFilename(),'冬夜星芒-远方的你.mp4');
    await download.saveAs(prefix+'.mp4');
    assert.deepEqual(errors,[]);
    console.log(channel,'offline preview, cancel, export OK',prefix+'.mp4');
  } finally {
    await browser.close();
  }
}
check().catch(error=>{console.error(error);process.exitCode=1});

