using MusiqueService.Models;
using System;
using Microsoft.EntityFrameworkCore ;  
using System.Collections.Generic;
using System.Linq;

namespace MusiqueService.Data
{
    public class MusiqueRepo : IMusiqueRepo
    {
        private readonly AppDbContext _context;

        public MusiqueRepo(AppDbContext context)
        {
            _context = context;
        }

        // Créer une nouvelle musique
        public void CreateMusique(MusiqueModel musique)
        {
            
                if (musique == null)
                    throw new ArgumentNullException(nameof(musique));

                if (ExternalMusiqueExists(musique.MusicId))
                    throw new InvalidOperationException("Cette musique existe déjà !");

                _context.Musiques.Add(musique);
        }

        

public IEnumerable<MusiqueModel> GetAllMusique()
{
    return _context.Musiques
        .Include(m => m.Audio)
        .Include(m => m.Cover)
        .ToList();
}

public MusiqueModel GetMusiqueById(Guid musicId)
{
    return _context.Musiques
        .Include(m => m.Audio)
        .Include(m => m.Cover)
        .FirstOrDefault(m => m.MusicId == musicId);
}


public void DeleteMusique( Guid musicId)
{
   var musique  =  _context.Musiques .FirstOrDefault(m => m.MusicId == musicId);
   if ( musique ==null)
         throw  new ArgumentNullException($"Musique avec l'ID {musicId} introuvable") ; 
   

   _context.Musiques.Remove(musique) ;  
   _context.SaveChanges();
}


        // Vérifie si la musique existe par GUID (externe)
        public bool ExternalMusiqueExists(Guid musicId)
        {
            return _context.Musiques.Any(m => m.MusicId == musicId);
        }

        // Vérifie si la musique existe par GUID
        public bool MusiqueExists(Guid musicId)
        {
            return _context.Musiques.Any(m => m.MusicId == musicId);
        }

        // Met à jour les détails de l'utilisateur pour toutes les musiques associées
        public void UpdateUserDetails(string Id, string role)
        {
            var musiques = _context.Musiques.Where(m => m.UserId == Id).ToList();

            foreach (var musique in musiques)
                    musique.Role = role;
            

            _context.SaveChanges();
        }   

        // Sauvegarde les changements dans le contexte
        public bool SaveChanges()
        {
            return (_context.SaveChanges() >= 0);
        }
    }
}
