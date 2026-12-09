import {Config} from '@remotion/cli/config';

// Thumbnails are PNG stills at 1280x720 (YouTube's standard size).
Config.setStillImageFormat('png');
// Video frames are rendered as PNG too (lossless intermediate frames).
Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
