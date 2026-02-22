package com.musicapp.music_backend;

import com.musicapp.music_backend.entity.Song;
import com.musicapp.music_backend.repository.SongRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/songs")
public class SongController {

    private final SongRepository songRepository;
    public SongController(SongRepository songRepository) { this.songRepository = songRepository; }

    @GetMapping
    public List<Song> getAllSongs() { return songRepository.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Song> getSongById(@PathVariable Long id){
        return songRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/upload")
    public Song uploadSong(
            @RequestParam("title") String title,
            @RequestParam("artist") String artist,
            @RequestParam("genre") String genre,
            @RequestParam("file") MultipartFile file,
            @RequestParam("cover") MultipartFile cover
    ) throws Exception {
        String folder = "D:/FACULTAD LUCAS/app music/music_backend/uploads/";
        File dir = new File(folder); if(!dir.exists()) dir.mkdirs();

        // Guardar audio
        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        file.transferTo(new File(folder + fileName));

        // Guardar portada
        String coverName = System.currentTimeMillis() + "_cover_" + cover.getOriginalFilename();
        cover.transferTo(new File(folder + coverName));

        Song song = new Song();
        song.setTitle(title);
        song.setArtist(artist);
        song.setGenre(genre);
        song.setAudioPath(fileName);
        song.setCoverPath(coverName);
        song.setOriginalFileName(file.getOriginalFilename());
        song.setUploadDate(LocalDateTime.now());

        return songRepository.save(song);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSong(@PathVariable Long id){
        if(!songRepository.existsById(id)) return ResponseEntity.notFound().build();
        songRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}