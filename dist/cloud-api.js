/* Same-origin API client. Supabase keys remain on the server. */
class CloudApi{
  constructor(){this.session=AEUStore.get('aeu-cloud-session',null)}
  get token(){return this.session?.access_token||''}
  async request(path,{method='GET',body,auth=false,accessToken=''}={}){const token=accessToken||this.token,response=await fetch(`/api/v1${path}`,{method,headers:{'Content-Type':'application/json',...(auth&&token?{Authorization:`Bearer ${token}`}:{})},body:body===undefined?undefined:JSON.stringify(body)});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||`API ${response.status}`);return data}
  health(){return this.request('/health')}
  async login(email,password){if(!this.token){AEUStore.set('aeu-guest-completed',AEUStore.get('aeu-completed',[]));AEUStore.set('aeu-guest-profile',AEUStore.get('aeu-profile-session',null));AEUStore.set('aeu-guest-learning-entries',AEUStore.get('aeu-learning-entries',[]))}this.session=await this.request('/auth/login',{method:'POST',body:{email,password}});AEUStore.set('aeu-cloud-session',this.session);return this.me()}
  signup(name,email,password){return this.request('/auth/signup',{method:'POST',body:{name,email,password}})}
  recover(email){return this.request('/auth/recover',{method:'POST',body:{email}})}
  updatePassword(accessToken,password){return this.request('/auth/password',{method:'POST',body:{password},auth:true,accessToken})}
  me(){return this.request('/auth/me',{auth:true})}
  logout(){this.session=null;AEUStore.remove('aeu-cloud-session');navigator.serviceWorker?.controller?.postMessage({type:'CLEAR_PRIVATE_DATA'})}
  list(resource,{admin=true}={}){return this.request(`/${resource}${admin?'?admin=1':''}`,{auth:true})}
  create(resource,data){return this.request(`/${resource}`,{method:'POST',body:data,auth:true})}
  update(resource,id,data){return this.request(`/${resource}/${id}`,{method:'PATCH',body:data,auth:true})}
  remove(resource,id){return this.request(`/${resource}/${id}`,{method:'DELETE',auth:true})}
}
window.AEUCloud=new CloudApi();
