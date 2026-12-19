class DialogManager{
  constructor(){
    this.stack=[];
    this.states=new WeakMap();
    this.previousOverflow='';
    document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('close',()=>this.onClose(dialog)));
    document.addEventListener('click',event=>{
      const dialog=event.target.closest?.('dialog');
      if(!dialog)return;
      const closeButton=event.target.closest('[aria-label="Yopish"],.lesson-close,[value="cancel"]');
      if(closeButton){event.preventDefault();event.stopImmediatePropagation();this.close(dialog);return}
      if(event.target===dialog)this.close(dialog);
    },true);
    document.addEventListener('submit',event=>{
      if(event.target instanceof HTMLFormElement&&event.target.method==='dialog')event.preventDefault();
    },true);
    document.addEventListener('cancel',event=>{
      const dialog=event.target;
      if(dialog?.tagName!=='DIALOG')return;
      event.preventDefault();
      this.close(dialog);
    },true);
    document.addEventListener('keydown',event=>this.onKeydown(event),true);
  }
  snapshot(dialog){
    return [...dialog.querySelectorAll('input,textarea,select')].map(field=>({
      value:field.type==='checkbox'||field.type==='radio'?field.checked:field.value
    }));
  }
  isDirty(dialog){
    const state=this.states.get(dialog);
    if(!state)return false;
    const current=this.snapshot(dialog);
    return current.length!==state.baseline.length||current.some((field,index)=>field.value!==state.baseline[index].value);
  }
  open(dialog){
    if(!dialog||dialog.open)return;
    if(!this.stack.length){this.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden'}
    const previousFocus=document.activeElement;
    if(!dialog.hasAttribute('tabindex'))dialog.setAttribute('tabindex','-1');
    dialog.setAttribute('aria-modal','true');
    this.states.set(dialog,{previousFocus,baseline:this.snapshot(dialog)});
    this.nativeShowModal.call(dialog);
    this.stack.push(dialog);
    requestAnimationFrame(()=>this.focusInitial(dialog));
  }
  close(dialog,{force=false}={}){
    if(!dialog?.open)return false;
    if(!force&&this.isDirty(dialog)&&!window.confirm('Saqlanmagan o‘zgarishlar mavjud. Chiqishni xohlaysizmi?'))return false;
    this.nativeClose.call(dialog);
    return true;
  }
  focusInitial(dialog){
    if(!dialog.open)return;
    const focusable=dialog.querySelector('input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])');
    (focusable||dialog).focus();
  }
  onClose(dialog){
    const index=this.stack.lastIndexOf(dialog);
    if(index<0)return;
    this.stack.splice(index,1);
    const state=this.states.get(dialog);
    this.states.delete(dialog);
    const top=this.stack.at(-1);
    if(top?.open){if(state?.previousFocus&&top.contains(state.previousFocus))state.previousFocus.focus();else this.focusInitial(top)}
    else{document.body.style.overflow=this.previousOverflow;if(state?.previousFocus?.isConnected)state.previousFocus.focus()}
  }
  onKeydown(event){
    const dialog=this.stack.at(-1);
    if(!dialog?.open)return;
    if(event.key==='Escape'){event.preventDefault();this.close(dialog);return}
    if(event.key!=='Tab')return;
    const items=[...dialog.querySelectorAll('input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')];
    if(!items.length){event.preventDefault();dialog.focus();return}
    const first=items[0],last=items.at(-1);
    if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus()}
  }
}
const manager=new DialogManager();
manager.nativeShowModal=HTMLDialogElement.prototype.showModal;
manager.nativeClose=HTMLDialogElement.prototype.close;
HTMLDialogElement.prototype.showModal=function(){manager.open(this)};
HTMLDialogElement.prototype.close=function(returnValue){manager.close(this,{force:returnValue==='saved'})};
window.AEUDialogs=manager;
