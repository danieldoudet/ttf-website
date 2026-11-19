export function useRouter(){return {push:(path:string)=>window.location.assign(new URL(path,"https://console.thetoothfairytw.com").href)};}
