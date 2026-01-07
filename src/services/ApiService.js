// YouTube API Configuration with Multiple Keys for Brazil Region
// IMPORTANT: Replace with your actual YouTube API keys
const API_KEYS = [
  'AIzaSyAkpSUobS1_L2FztkyQ_2YM1kHobjv09CQ', // Replace with your API key 1
  'AIzaSyA6iPUXRwUb4vzC-nCpLYroWFC2jHkVElA', // Replace with your API key 2
  'AIzaSyBJimK4ShJxgF_MXm0T5i2qEwy-P7WhjPI', // Replace with your API key 3
  'AIzaSyCQn44SVpCDhIPYCcp9taUcXi_15pOEl8Y', // Replace with your API key 4
  'AIzaSyCjKMSVD6vmTlKEcXPFhKF3rR9YMfTdb48', // Replace with your API key 5
  'AIzaSyCzUhNE09z7S6fAOfzyp1wG9RBb-Xs4hXU', // Replace with your API key 6
  'AIzaSyDAs6T312GBSnbikTMvJ2439Qm547j5jjs', // Replace with your API key 7
  'AIzaSyDmVsYXpaH9IvrzzmkGwleZD9SFIwQKzZ0', // Replace with your API key 8
  'AIzaSyBXdikBO_zV8RJF5kOXIK2ZZzXA2oGyrAM', // Replace with your API key 9
  'AIzaSyCO43SCw8o4VrTC72M0wdgr8Sshov4-sZI', // Replace with your API key 10
  'AIzaSyDo_0YDdRQ38vbVQ19Ng8bAHhRaNvyj_1s', // Replace with your API key 11 
  'AIzaSyAblinAxL4_M8EW2EZdeFVyiNV238ioFAY', // Replace with your API key 12
  'AIzaSyDNZBDmYooRfOzZI31DvFh2GGrcoxuWNXw', // Replace with your API key 13
  'AIzaSyDeEu_SyZRpCY52pZv5AMkNLVMSl-BY5pE', // Replace with your API key 14
  'AIzaSyBM75GfcrEbkNqXDHJ99TtVwqtwMp9R62s', // Replace with your API key 15
  'AIzaSyDNNC7tbd8qj0oXl2Qzo3SJpWFXCyuiznc', // Replace with your API key 16
  'AIzaSyAMdROKeeHU7tf4tRN-IU8Sl5HLowoQgf4', // Replace with your API key 17
  'AIzaSyC0u6BRsbIZt3Y-A1L1pFVpulI4jxx7TCs', // Replace with your API key 18
  'AIzaSyB8TtgZ6S9Pjwh2Nn3DjthvoETYmz3GxrU',
  'AIzaSyA76TjdWx_g4wy7fBiajHYQZccsJ54HwLI',
  'AIzaSyAN0gB72ujHn9JQEgDzg5KJ1EmeapxYgM4',
  'AIzaSyBmvYzWt2NIbygjftD7Go1GYTBIErIXLZg',
  'AIzaSyBugI7tr7CT059kD1ujVKvcWw46PCGy2_w',
  'AIzaSyBb8gP769YmE0H1oDs1toEyfAoGAY0Vxh0',
  'AIzaSyCUrCWVnJeYU02P6oLcVSmkAuE-hRu3ZnU',


];

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Enhanced API key rotation with error tracking
let currentKeyIndex = 0;
let keyErrors = new Map();
let lastSuccessfulKey = null;

const getNextApiKey = () => {
  if (lastSuccessfulKey && !keyErrors.has(lastSuccessfulKey)) {
    return lastSuccessfulKey;
  }

  let attempts = 0;
  while (attempts < API_KEYS.length) {
    const key = API_KEYS[currentKeyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;

    const keyError = keyErrors.get(key);
    if (!keyError || Date.now() - keyError.timestamp > 60000) {
      return key;
    }
    attempts++;
  }

  return API_KEYS[0];
};

const markKeyError = (key, error) => {
  keyErrors.set(key, {
    error: error.message,
    timestamp: Date.now()
  });
  console.warn(`API key marked as problematic:`, error.message);
};

const markKeySuccess = (key) => {
  keyErrors.delete(key);
  lastSuccessfulKey = key;
};

const makeApiRequest = async (endpoint, params = {}, retryCount = 0) => {
  const apiKey = getNextApiKey();
  const url = new URL(`${BASE_URL}${endpoint}`);

  // Set Brazil as default region for all requests
  const defaultParams = {
    regionCode: 'BR',
    hl: 'pt-BR',
    ...params
  };

  url.searchParams.append('key', apiKey);
  Object.keys(defaultParams).forEach(key => {
    if (defaultParams[key] !== undefined && defaultParams[key] !== null) {
      url.searchParams.append(key, defaultParams[key]);
    }
  });

  try {
    console.log(`Making API request to: ${endpoint} with key: ${apiKey.substring(0, 10)}...`);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!response.ok) {
      if (response.status === 403) {
        const errorMessage = data.error?.message || 'Quota exceeded';
        markKeyError(apiKey, new Error(errorMessage));

        if (retryCount < API_KEYS.length - 1) {
          console.warn(`API key quota exceeded, trying next key... (attempt ${retryCount + 1})`);
          return makeApiRequest(endpoint, params, retryCount + 1);
        }
        throw new Error(`All API keys exhausted: ${errorMessage}`);
      }

      if (response.status === 400) {
        throw new Error(`Bad request: ${data.error?.message || 'Invalid parameters'}`);
      }

      throw new Error(`API request failed: ${response.status} - ${data.error?.message || 'Unknown error'}`);
    }

    markKeySuccess(apiKey);
    return data;

  } catch (error) {
    console.error('API request error:', error);

    if (error.name === 'TypeError' && retryCount < 2) {
      console.warn(`Network error, retrying... (attempt ${retryCount + 1})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return makeApiRequest(endpoint, params, retryCount + 1);
    }

    throw error;
  }
};

// Function to get channel thumbnails for videos
const getChannelThumbnails = async (channelIds) => {
  if (!channelIds || channelIds.length === 0) return {};

  try {
    const uniqueChannelIds = [...new Set(channelIds)].slice(0, 50);
    const data = await makeApiRequest('/channels', {
      part: 'snippet',
      id: uniqueChannelIds.join(',')
    });

    const thumbnailsMap = {};
    if (data.items) {
      data.items.forEach(channel => {
        thumbnailsMap[channel.id] = channel.snippet.thumbnails;
      });
    }

    return thumbnailsMap;
  } catch (error) {
    console.warn('Failed to get channel thumbnails:', error.message);
    return {};
  }
};

// Function to get video comments
export const getVideoComments = async (videoId, maxResults = 100, order = 'relevance') => {
  try {
    console.log(`Fetching comments for video: ${videoId}`);
    
    const data = await makeApiRequest('/commentThreads', {
      part: 'snippet,replies',
      videoId,
      order,
      maxResults,
      textFormat: 'plainText'
    });

    if (!data.items) {
      console.log('No comments found for this video');
      return [];
    }

    console.log(`Found ${data.items.length} comment threads`);

    // Process comments and replies
    const processedComments = data.items.map(thread => {
      const topComment = thread.snippet.topLevelComment.snippet;
      
      const comment = {
        id: thread.snippet.topLevelComment.id,
        threadId: thread.id,
        authorDisplayName: topComment.authorDisplayName,
        authorProfileImageUrl: topComment.authorProfileImageUrl,
        authorChannelUrl: topComment.authorChannelUrl,
        authorChannelId: topComment.authorChannelId?.value || null,
        textDisplay: topComment.textDisplay,
        textOriginal: topComment.textOriginal,
        likeCount: topComment.likeCount || 0,
        publishedAt: topComment.publishedAt,
        updatedAt: topComment.updatedAt,
        canRate: topComment.canRate,
        totalReplyCount: thread.snippet.totalReplyCount || 0,
        isLiked: false, // Default state
        replies: []
      };

      // Process replies if they exist
      if (thread.replies && thread.replies.comments) {
        comment.replies = thread.replies.comments.map(reply => {
          const replySnippet = reply.snippet;
          return {
            id: reply.id,
            authorDisplayName: replySnippet.authorDisplayName,
            authorProfileImageUrl: replySnippet.authorProfileImageUrl,
            authorChannelUrl: replySnippet.authorChannelUrl,
            authorChannelId: replySnippet.authorChannelId?.value || null,
            textDisplay: replySnippet.textDisplay,
            textOriginal: replySnippet.textOriginal,
            likeCount: replySnippet.likeCount || 0,
            publishedAt: replySnippet.publishedAt,
            updatedAt: replySnippet.updatedAt,
            parentId: replySnippet.parentId,
            canRate: replySnippet.canRate,
            isLiked: false
          };
        });
      }

      return comment;
    });

    return processedComments;

  } catch (error) {
    console.error('Error fetching video comments:', error);
    
    // Return empty array if comments are disabled or not available
    if (error.message.includes('disabled') || error.message.includes('not found')) {
      return [];
    }
    
    throw error;
  }
};

// Function to get more replies for a comment thread
export const getCommentReplies = async (parentId, maxResults = 20) => {
  try {
    const data = await makeApiRequest('/comments', {
      part: 'snippet',
      parentId,
      maxResults,
      textFormat: 'plainText'
    });

    if (!data.items) {
      return [];
    }

    return data.items.map(reply => {
      const replySnippet = reply.snippet;
      return {
        id: reply.id,
        authorDisplayName: replySnippet.authorDisplayName,
        authorProfileImageUrl: replySnippet.authorProfileImageUrl,
        authorChannelUrl: replySnippet.authorChannelUrl,
        authorChannelId: replySnippet.authorChannelId?.value || null,
        textDisplay: replySnippet.textDisplay,
        textOriginal: replySnippet.textOriginal,
        likeCount: replySnippet.likeCount || 0,
        publishedAt: replySnippet.publishedAt,
        updatedAt: replySnippet.updatedAt,
        parentId: replySnippet.parentId,
        canRate: replySnippet.canRate,
        isLiked: false
      };
    });

  } catch (error) {
    console.error('Error fetching comment replies:', error);
    return [];
  }
};

export const searchVideos = async (query, maxResults = 24) => {
  const cleanQuery = query.trim().replace(/[^\w\s\-'\"]/g, ' ').replace(/\s+/g, ' ');

  if (!cleanQuery || cleanQuery.length < 1) {
    console.warn('Invalid search query:', query);
    return [];
  }

  console.log(`Searching for: "${cleanQuery}" in Brazil region`);

  const searchStrategies = [
    {
      q: cleanQuery,
      order: 'relevance',
      type: 'video',
      videoEmbeddable: 'true',
      videoSyndicated: 'true',
      safeSearch: 'moderate',
      eventType: 'live',
      maxResults: Math.min(maxResults, 50)
    },
    {
      q: cleanQuery,
      order: 'viewCount',
      type: 'video',
      videoEmbeddable: 'true',
      maxResults: Math.min(Math.ceil(maxResults / 2), 25)
    },
    {
      q: `"${cleanQuery}"`,
      order: 'relevance',
      type: 'video',
      maxResults: Math.min(Math.ceil(maxResults / 3), 20)
    }
  ];

  let allResults = [];
  let searchSuccess = false;

  for (let i = 0; i < searchStrategies.length && allResults.length < maxResults; i++) {
    const strategy = searchStrategies[i];

    try {
      console.log(`Trying search strategy ${i + 1}:`, strategy.q);

      const data = await makeApiRequest('/search', {
        part: 'snippet',
        ...strategy
      });

      if (data.items && data.items.length > 0) {
        console.log(`Strategy ${i + 1} found ${data.items.length} videos`);
        allResults = [...allResults, ...data.items];
        searchSuccess = true;
      }

    } catch (strategyError) {
      console.warn(`Search strategy ${i + 1} failed:`, strategyError.message);
      continue;
    }
  }

  if (!searchSuccess || allResults.length === 0) {
    console.log('Trying fallback searches...');

    const fallbackQueries = [
      cleanQuery.split(' ')[0],
      cleanQuery.replace(/\s+/g, '+'),
      cleanQuery.split(' ').slice(0, 2).join(' ')
    ];

    for (const fallbackQuery of fallbackQueries) {
      if (allResults.length >= maxResults) break;

      try {
        const data = await makeApiRequest('/search', {
          part: 'snippet',
          q: fallbackQuery,
          type: 'video',
          order: 'relevance',
          maxResults: 10
        });

        if (data.items && data.items.length > 0) {
          console.log(`Fallback search found ${data.items.length} videos`);
          allResults = [...allResults, ...data.items];
          break;
        }
      } catch (fallbackError) {
        console.warn('Fallback search failed:', fallbackError.message);
      }
    }
  }

  const uniqueResults = allResults
    .filter((video, index, self) => {
      const videoId = video.id?.videoId || video.id;
      return videoId && index === self.findIndex(v => (v.id?.videoId || v.id) === videoId);
    })
    .slice(0, maxResults);

  if (uniqueResults.length === 0) {
    console.warn('No videos found for query:', query);
    return [];
  }

  console.log(`Found ${uniqueResults.length} unique videos`);

  try {
    const videoIds = uniqueResults.map(video => video.id?.videoId || video.id).filter(Boolean);
    const detailsData = await makeApiRequest('/videos', {
      part: 'statistics,contentDetails,status,liveStreamingDetails',
      id: videoIds.join(',')
    });

    // Get unique channel IDs for thumbnail fetching
    const channelIds = uniqueResults.map(video => video.snippet.channelId).filter(Boolean);
    const channelThumbnails = await getChannelThumbnails(channelIds);

    const videosWithDetails = uniqueResults.map(video => {
      const videoId = video.id?.videoId || video.id;
      const details = detailsData.items?.find(detail => detail.id === videoId);

      return {
        ...video,
        snippet: {
          ...video.snippet,
          channelThumbnails: channelThumbnails[video.snippet.channelId] || null
        },
        statistics: details?.statistics || {
          viewCount: '0',
          likeCount: '0',
          commentCount: '0'
        },
        contentDetails: details?.contentDetails || {
          duration: 'PT0S'
        },
        status: details?.status,
        liveStreamingDetails: details?.liveStreamingDetails
      };
    });

    const availableVideos = videosWithDetails.filter(video => {
      const status = video.status;
      return !status || (
        status.uploadStatus !== 'rejected' &&
        status.privacyStatus !== 'private' &&
        status.uploadStatus !== 'deleted'
      );
    });

    console.log(`Returning ${availableVideos.length} available videos`);
    return availableVideos;

  } catch (detailsError) {
    console.warn('Failed to get video details:', detailsError.message);
    return uniqueResults;
  }
};

export const getTrendingVideos = async (maxResults = 20) => {
  try {
    const data = await makeApiRequest('/videos', {
      part: 'snippet,statistics,contentDetails,liveStreamingDetails',
      chart: 'mostPopular',
      maxResults
    });

    if (data.items && data.items.length > 0) {
      // Get channel thumbnails
      const channelIds = data.items.map(item => item.snippet.channelId).filter(Boolean);
      const channelThumbnails = await getChannelThumbnails(channelIds);

      return data.items.map(video => ({
        ...video,
        snippet: {
          ...video.snippet,
          channelThumbnails: channelThumbnails[video.snippet.channelId] || null
        }
      }));
    }

    return data.items || [];
  } catch (error) {
    console.error('Error fetching trending videos:', error);
    return [];
  }
};

export const getLiveStreams = async (maxResults = 20) => {
  try {
    const data = await makeApiRequest('/search', {
      part: 'snippet',
      eventType: 'live',
      type: 'video',
      order: 'viewCount',
      maxResults
    });

    const videoIds = data.items?.map(item => item.id.videoId).join(',');
    if (videoIds) {
      const detailsData = await makeApiRequest('/videos', {
        part: 'statistics,contentDetails,liveStreamingDetails',
        id: videoIds
      });

      // Get channel thumbnails
      const channelIds = data.items.map(item => item.snippet.channelId).filter(Boolean);
      const channelThumbnails = await getChannelThumbnails(channelIds);

      return data.items.map(video => {
        const details = detailsData.items?.find(detail => detail.id === video.id.videoId);
        return {
          ...video,
          snippet: {
            ...video.snippet,
            channelThumbnails: channelThumbnails[video.snippet.channelId] || null
          },
          statistics: details?.statistics,
          contentDetails: details?.contentDetails,
          liveStreamingDetails: details?.liveStreamingDetails
        };
      });
    }

    return data.items || [];
  } catch (error) {
    console.error('Error fetching live streams:', error);
    return [];
  }
};

export const getVideoDetails = async (videoId) => {
  try {
    const data = await makeApiRequest('/videos', {
      part: 'snippet,statistics,contentDetails,liveStreamingDetails',
      id: videoId
    });

    return data.items?.[0] || null;
  } catch (error) {
    console.error('Error fetching video details:', error);
    return null;
  }
};

export const getRelatedVideos = async (videoId, maxResults = 10) => {
  try {
    const videoDetails = await getVideoDetails(videoId);
    if (!videoDetails) return [];

    const title = videoDetails.snippet.title;
    const keywords = title.split(' ').slice(0, 3).join(' ');

    const data = await makeApiRequest('/search', {
      part: 'snippet',
      q: keywords,
      type: 'video',
      maxResults,
      order: 'relevance'
    });

    const relatedVideos = data.items?.filter(item => item.id.videoId !== videoId) || [];

    const videoIds = relatedVideos.map(item => item.id.videoId).join(',');
    if (videoIds) {
      const detailsData = await makeApiRequest('/videos', {
        part: 'statistics,contentDetails',
        id: videoIds
      });

      // Get channel thumbnails
      const channelIds = relatedVideos.map(item => item.snippet.channelId).filter(Boolean);
      const channelThumbnails = await getChannelThumbnails(channelIds);

      return relatedVideos.map(video => {
        const details = detailsData.items?.find(detail => detail.id === video.id.videoId);
        return {
          ...video,
          snippet: {
            ...video.snippet,
            channelThumbnails: channelThumbnails[video.snippet.channelId] || null
          },
          statistics: details?.statistics,
          contentDetails: details?.contentDetails
        };
      });
    }

    return relatedVideos;
  } catch (error) {
    console.error('Error fetching related videos:', error);
    return [];
  }
};

export const getChannelDetails = async (channelId) => {
  try {
    const data = await makeApiRequest('/channels', {
      part: 'snippet,statistics,brandingSettings',
      id: channelId
    });

    return data.items?.[0] || null;
  } catch (error) {
    console.error('Error fetching channel details:', error);
    return null;
  }
};

export const getChannelVideos = async (channelId, maxResults = 20) => {
  try {
    const data = await makeApiRequest('/search', {
      part: 'snippet',
      channelId,
      type: 'video',
      maxResults,
      order: 'date'
    });

    const videoIds = data.items?.map(item => item.id.videoId).join(',');
    if (videoIds) {
      const detailsData = await makeApiRequest('/videos', {
        part: 'statistics,contentDetails',
        id: videoIds
      });

      // Get channel thumbnails
      const channelIds = data.items.map(item => item.snippet.channelId).filter(Boolean);
      const channelThumbnails = await getChannelThumbnails(channelIds);

      return data.items.map(video => {
        const details = detailsData.items?.find(detail => detail.id === video.id.videoId);
        return {
          ...video,
          snippet: {
            ...video.snippet,
            channelThumbnails: channelThumbnails[video.snippet.channelId] || null
          },
          statistics: details?.statistics,
          contentDetails: details?.contentDetails
        };
      });
    }

    return data.items || [];
  } catch (error) {
    console.error('Error fetching channel videos:', error);
    return [];
  }
};