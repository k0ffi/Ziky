npm install expo-av

ATTENTION
POUR BUILD 
FAIRE dans ./server/build.sh







docker build --no-cache -t test .
docker run test
docker-compose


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


