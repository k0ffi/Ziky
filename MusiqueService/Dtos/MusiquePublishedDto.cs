namespace MusiqueService.Dtos
{
    public class  MusiquePublishedDto
    {

        public int Id { get; set; }            // identifiant unique    
        public string Titre { get; set; }      // titre de la musique
         
        public string Artiste { get; set; }    // artiste ou groupe

    
        public string Genre { get; set; }      // genre musical ()
          
        public double Duree { get; set; }    // durée du morceau

        public DateTime DateSortie { get; set; } // date de sortie
     
     
        public int AlbumId { get; set; }  // clé étrangère vers l'album
        public string Event { get; set; }  // type d'événement (ex: "Musique_Publiée")
    }
}