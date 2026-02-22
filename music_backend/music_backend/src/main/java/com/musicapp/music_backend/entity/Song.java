package com.musicapp.music_backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="songs")
public class Song {

    @Id
    @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @Column(nullable=false)
    private String title;

    @Column(nullable=false)
    private String artist;

    @Column(nullable=false)
    private String genre;

    private String audioPath;      // archivo de audio
    private String coverPath;      // portada
    private String originalFileName;
    private LocalDateTime uploadDate;

    public Song() { this.uploadDate = LocalDateTime.now(); }

    // Getters y setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id=id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title=title; }
    public String getArtist() { return artist; }
    public void setArtist(String artist) { this.artist=artist; }
    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre=genre; }
    public String getAudioPath() { return audioPath; }
    public void setAudioPath(String audioPath) { this.audioPath=audioPath; }
    public String getCoverPath() { return coverPath; }
    public void setCoverPath(String coverPath) { this.coverPath=coverPath; }
    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String originalFileName) { this.originalFileName=originalFileName; }
    public LocalDateTime getUploadDate() { return uploadDate; }
    public void setUploadDate(LocalDateTime uploadDate) { this.uploadDate=uploadDate; }
}