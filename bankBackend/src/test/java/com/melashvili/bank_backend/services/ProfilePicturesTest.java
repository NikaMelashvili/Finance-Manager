package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.exception.ApiException;
import org.junit.jupiter.api.Test;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ProfilePicturesTest {

    @Test
    void downscalesLargeImagesToPng() throws Exception {
        ByteArrayOutputStream jpeg = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(1024, 512, BufferedImage.TYPE_INT_RGB), "jpg", jpeg);

        BufferedImage result = ImageIO.read(new ByteArrayInputStream(ProfilePictures.normalize(jpeg.toByteArray())));

        assertThat(result.getWidth()).isEqualTo(256);
        assertThat(result.getHeight()).isEqualTo(128);
    }

    @Test
    void rejectsNonImages() {
        assertThatThrownBy(() -> ProfilePictures.normalize("hello".getBytes()))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("must be a PNG");
    }
}
