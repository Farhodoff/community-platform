/* P6: live integration entry points and API documentation. */
$$('[data-open-integration]').forEach(button=>button.onclick=()=>{
  const name=button.dataset.openIntegration;switchIntegrationTab(name);
  const target=$(`[data-integration-tab="${name}"]`);target?.scrollIntoView({behavior:'smooth',block:'center'});target?.focus();
});
$('#openApiDocs').onclick=()=>$('#apiDocsDialog').showModal();
$('[data-close-api-docs]').onclick=()=>$('#apiDocsDialog').close();
