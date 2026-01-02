import React from 'react';
import { Box, Button, Typography, Container } from '@mui/material';
import { Home, SearchOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          py: 8,
        }}
      >
        <Box
          sx={{
            mb: 4,
            p: 3,
            borderRadius: '50%',
            bgcolor: '#f0f9ff',
            color: '#0ea5e9',
          }}
        >
          <SearchOff sx={{ fontSize: 80 }} />
        </Box>

        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: '3rem', md: '4rem' },
            fontWeight: 800,
            mb: 2,
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          404
        </Typography>

        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            mb: 2,
            color: '#1e293b',
          }}
        >
          الصفحة غير موجودة
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: '#64748b',
            mb: 4,
            maxWidth: 500,
          }}
        >
          عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها. تأكد من العنوان
          أو جرب استخدام البحث.
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <Button
            variant="contained"
            startIcon={<Home />}
            onClick={() => navigate('/')}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              bgcolor: '#3b82f6',
              '&:hover': {
                bgcolor: '#2563eb',
              },
            }}
          >
            العودة للرئيسية
          </Button>

          <Button
            variant="outlined"
            onClick={() => window.history.back()}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              borderColor: '#cbd5e1',
              color: '#475569',
              '&:hover': {
                borderColor: '#94a3b8',
                bgcolor: '#f1f5f9',
              },
            }}
          >
            الرجوع للخلف
          </Button>
        </Box>

        <Box sx={{ mt: 8, width: '100%' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            يمكنك أيضاً زيارة:
          </Typography>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            {['نقطة البيع', 'سير العمل', 'إدارة العملاء', 'المصروفات'].map(
              (page) => (
                <Button
                  key={page}
                  variant="text"
                  onClick={() =>
                    navigate(
                      `/${
                        page === 'نقطة البيع'
                          ? 'pos'
                          : page === 'سير العمل'
                          ? 'workflow'
                          : page === 'إدارة العملاء'
                          ? 'crm'
                          : 'expenses'
                      }`
                    )
                  }
                  sx={{
                    color: '#475569',
                    '&:hover': {
                      color: '#3b82f6',
                      bgcolor: 'transparent',
                    },
                  }}
                >
                  {page}
                </Button>
              )
            )}
          </Box>
        </Box>
      </Box>
    </Container>
  );
};

export default NotFoundPage;
