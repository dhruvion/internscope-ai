import {cpSync} from 'node:fs'
cpSync('web','dist',{recursive:true})
for(const asset of ['walkthrough.mp4','matches.jpg'])cpSync('docs/'+asset,'dist/'+asset)
