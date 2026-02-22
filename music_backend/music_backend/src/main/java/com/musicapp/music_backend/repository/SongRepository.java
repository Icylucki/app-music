package com.musicapp.music_backend.repository;

import com.musicapp.music_backend.entity.Song;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SongRepository extends JpaRepository<Song, Long> {
    // JpaRepository ya da métodos CRUD: findAll, save, deleteById, etc.
}