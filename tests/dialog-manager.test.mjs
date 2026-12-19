import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../dist/dialog-manager.js',import.meta.url),'utf8');

function createDialogEnvironment(){
  const documentHandlers={};
  const document={body:{style:{overflow:'auto'}},activeElement:null,querySelectorAll:()=>[dialog],addEventListener:(name,handler)=>documentHandlers[name]=handler};
  class NativeDialog{
    constructor(){this.tagName='DIALOG';this.open=false;this.attributes=new Set();this.handlers={};this.fields=[{type:'text',value:'initial',focus(){document.activeElement=this}}];this.controls=[...this.fields,{focus(){document.activeElement=this}}]}
    addEventListener(name,handler){this.handlers[name]=handler}
    querySelectorAll(selector){return selector.startsWith('input,textarea')?this.fields:this.controls}
    querySelector(){return this.controls[0]}
    hasAttribute(name){return this.attributes.has(name)}
    setAttribute(name){this.attributes.add(name)}
    showModal(){this.open=true}
    close(){this.open=false;this.handlers.close?.()}
    focus(){document.activeElement=this}
    contains(element){return this.controls.includes(element)}
  }
  const dialog=new NativeDialog(),previousFocus={isConnected:true,focus(){document.activeElement=this}};
  document.activeElement=previousFocus;
  const window={confirm:()=>true};
  const context={document,window,HTMLDialogElement:NativeDialog,HTMLFormElement:class{},requestAnimationFrame:callback=>callback()};
  vm.createContext(context);
  vm.runInContext(source,context);
  return{manager:context.window.AEUDialogs,dialog,document,documentHandlers,previousFocus,window};
}

test('dialog ochilganda focus va scroll boshqariladi, yopilganda tiklanadi',()=>{const{manager,dialog,document,previousFocus}=createDialogEnvironment();manager.open(dialog);assert.equal(dialog.open,true);assert.equal(document.body.style.overflow,'hidden');assert.equal(document.activeElement,dialog.controls[0]);manager.close(dialog,{force:true});assert.equal(dialog.open,false);assert.equal(document.body.style.overflow,'auto');assert.equal(document.activeElement,previousFocus)});
test('o‘zgartirilgan formani bekor qilish avval ogohlantiradi',()=>{const{manager,dialog,window}=createDialogEnvironment();manager.open(dialog);dialog.fields[0].value='unsaved';window.confirm=()=>false;assert.equal(manager.close(dialog),false);assert.equal(dialog.open,true);window.confirm=()=>true;assert.equal(manager.close(dialog),true);assert.equal(dialog.open,false)});
test('Escape eng yuqori ochiq modalni boshqaradi',()=>{const{manager,dialog,documentHandlers}=createDialogEnvironment();manager.open(dialog);let prevented=false;documentHandlers.keydown({key:'Escape',preventDefault(){prevented=true}});assert.equal(prevented,true);assert.equal(dialog.open,false)});
