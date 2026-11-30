const u=new URL("index.html",location.href);u.hash=location.hash; if(!u.hash)u.hash="spectator=1";location.replace(u.href);
