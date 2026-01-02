import React from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Box,
  Button,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp,
  People,
  AttachMoney,
  LocalShipping,
  AssignmentTurnedIn,
  Inventory,
  ShoppingCart,
  AccessTime,
  Add,
} from '@mui/icons-material';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  progress?: number;
  trend?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  progress,
  trend,
}) => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 3,
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      border: '1px solid #e2e8f0',
      transition: 'all 0.3s',
      '&:hover': {
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
        transform: 'translateY(-2px)',
      },
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: `${color}15`,
            color: color,
          }}
        >
          {icon}
        </Box>
        {trend && (
          <Typography
            variant="caption"
            sx={{
              display: 'flex',
              alignItems: 'center',
              color: trend.startsWith('+') ? '#10b981' : '#ef4444',
              fontWeight: 600,
            }}
          >
            <TrendingUp fontSize="small" sx={{ mr: 0.5 }} />
            {trend}
          </Typography>
        )}
      </Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {title}
      </Typography>
      {progress !== undefined && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: '#e2e8f0',
              '& .MuiLinearProgress-bar': {
                bgcolor: color,
              },
            }}
          />
        </Box>
      )}
    </CardContent>
  </Card>
);

const HomePage: React.FC = () => {
  const stats: StatCardProps[] = [
    {
      title: 'إجمالي المبيعات اليوم',
      value: '5,240 ر.س',
      icon: <TrendingUp />,
      color: '#3b82f6',
      trend: '+12%',
    },
    {
      title: 'العملاء النشطين',
      value: '128',
      icon: <People />,
      color: '#10b981',
      trend: '+8%',
    },
    {
      title: 'المستحقات',
      value: '3,150 ر.س',
      icon: <AttachMoney />,
      color: '#f59e0b',
      progress: 65,
    },
    {
      title: 'طلبات التوصيل',
      value: '24',
      icon: <LocalShipping />,
      color: '#8b5cf6',
      trend: '+5',
    },
    {
      title: 'معدل الإنجاز',
      value: '89%',
      icon: <AssignmentTurnedIn />,
      color: '#ec4899',
      progress: 89,
    },
    {
      title: 'الطلبات النشطة',
      value: '18',
      icon: <AccessTime />,
      color: '#6366f1',
    },
  ];

  const quickActions = [
    { label: 'طلب جديد', icon: <Add />, color: '#3b82f6' },
    { label: 'تسجيل مصروف', icon: <AttachMoney />, color: '#10b981' },
    { label: 'طباعة فاتورة', icon: <ShoppingCart />, color: '#f59e0b' },
    { label: 'تسليم طلب', icon: <LocalShipping />, color: '#8b5cf6' },
  ];

  const recentActivities = [
    { time: 'منذ 5 دقائق', text: 'تم استقبال طلب جديد من العميل أحمد' },
    { time: 'منذ 30 دقيقة', text: 'تم تسليم 3 طلبات للتوصيل' },
    { time: 'منذ ساعة', text: 'تم تسجيل مصروفات اليوم: 850 ر.س' },
    { time: 'منذ ساعتين', text: 'تم إكمال 5 طلبات في قسم الكوي' },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* Welcome Banner */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 800, mb: 1 }}>
            مرحباً بك في نظام إدارة المغسلة
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9, maxWidth: '600px' }}>
            نظام متكامل لإدارة جميع عمليات المغسلة بكل كفاءة واحترافية
          </Typography>
          <Button
            variant="contained"
            sx={{
              mt: 3,
              bgcolor: 'white',
              color: '#3b82f6',
              '&:hover': {
                bgcolor: '#f8fafc',
              },
            }}
          >
            ابدأ جولة سريعة
          </Button>
        </Box>
      </Paper>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Quick Actions & Recent Activities */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: 'white',
              border: '1px solid #e2e8f0',
            }}
          >
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}
            >
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                الإجراءات السريعة
              </Typography>
              <Typography variant="body2" color="text.secondary">
                اضغط للتنفيذ السريع
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {quickActions.map((action, index) => (
                <Grid item xs={6} sm={3} key={index}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={action.icon}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      borderColor: `${action.color}30`,
                      color: action.color,
                      bgcolor: `${action.color}10`,
                      justifyContent: 'flex-start',
                      '&:hover': {
                        bgcolor: `${action.color}20`,
                        borderColor: action.color,
                      },
                    }}
                  >
                    {action.label}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              bgcolor: 'white',
              border: '1px solid #e2e8f0',
              height: '100%',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
              نشاطات اليوم
            </Typography>
            <Box>
              {recentActivities.map((activity, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    bgcolor: index === 0 ? '#eff6ff' : '#f8fafc',
                    borderLeft: `3px solid ${
                      index === 0 ? '#3b82f6' : '#e2e8f0'
                    }`,
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: '#f1f5f9',
                    },
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
                    {activity.text}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {activity.time}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HomePage;
