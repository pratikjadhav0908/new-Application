package com.myproj.backend.Service;

import com.myproj.backend.Model.Photo;
import com.myproj.backend.Repo.PhotoRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class PhotoService {

    @Autowired
    private PhotoRepository repo;

    public Photo save(byte[] imageBytes) {
        Photo photo = new Photo(imageBytes);
        return repo.save(photo);
    }
}