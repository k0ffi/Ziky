npm install expo-av
npm install grpc-web google-protobuf
npm install @react-navigation/native @react-navigation/native-stack

ATTENTION
POUR BUILD 
FAIRE dans ./server/build.sh



docker build --no-cache -t test .
docker run test
docker-compose


TESTER LA CONNECTION SERVEUR 

curl http://127.0.0.1:5000/ping                                                                                                                                            

{
  "reply": "pong",
  "success": true
}

curl http://172.19.0.3:5000/ping                                                                                                                                            

{
  "reply": "pong",
  "success": true
}
    ~  



wlp4s0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 192.168.1.101  netmask 255.255.255.0  broadcast 192.168.1.255
        inet6 fd94:e6b:5f8d:a400:8530:bd3f:8ff6:6d37  prefixlen 64  scopeid 0x0<global>
        inet6 fe80::1964:510c:589a:c261  prefixlen 64  scopeid 0x20<link>
        ether 2c:98:11:56:67:ef  txqueuelen 1000  (Ethernet)
        RX packets 923602  bytes 1183257674 (1.1 GiB)
        RX errors 0  dropped 0  overruns 0  frame 0
        TX packets 503674  bytes 122362772 (116.6 MiB)
        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0


en dehord du local utiliseer lùip de la machine ici 92.168.1.101








Gestion des permissions (micro problèmes)
https://docs.expo.dev/guides/permissions/ 


Ici
https://www.reddit.com/r/Python/comments/72v16x/how_can_i_have_virtualenv_set_in_a_docker/?tl=fr 

problem actuel: /usr/local/bin/python: No module named flask

le faite est que docker n'uilise pas l'environement viruel mem si c'est spécifier


piste de la virutalisation 
stackoverflow.com/questions/48561981/activate-python-virtualenv-in-dockerfile


concernant les sockage des image docker 
https://kodekloud.com/blog/where-docker-images-are-stored/ 


docker-compose down --volumes --remove-orphans
docker-compose build
docker-compose up


distance de levenshtein


