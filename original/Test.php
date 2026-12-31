<!DOCTYPE html>
<html>
<head>
    <title>Overlay Images</title>
    <style>
        .image-container {
            position: relative;
            width: 800px; /* Set the width of the container */
            height: 800px; /* Set the height of the container */
        }
        .background-image {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
        }
        .foreground-image {
            position: absolute;
            top: -50px; /* Adjust the top position as needed */
            left: -50px; /* Adjust the left position as needed */
            width: 900px; /* Set the width of the foreground image */
            height: 900px; /* Set the height of the foreground image */
        }
    </style>
</head>
<body>
    <div class="image-container">
        <img src="IMAGES/Une âme en échange.jpeg" alt="Background Image" class="background-image">
        <img src="Frame2.png" alt="Foreground Image" class="foreground-image">
    </div>
</body>
</html>
