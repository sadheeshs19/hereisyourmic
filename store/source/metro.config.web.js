const {getDefaultConfig}=require('expo/metro-config');const path=require('path');const c=getDefaultConfig(__dirname);
c.resolver.resolveRequest=(ctx,n,p)=>{if(p==='web'&&n==='react-native-purchases')return{type:'sourceFile',filePath:path.join(__dirname,'mocks/purchases.js')};
if(p==='web'&&n==='react-native-safe-area-context'&&ctx.originModulePath.startsWith(path.join(__dirname,'src')))return{type:'sourceFile',filePath:path.join(__dirname,'mocks/safe.js')};
return ctx.resolveRequest(ctx,n,p)};module.exports=c;
